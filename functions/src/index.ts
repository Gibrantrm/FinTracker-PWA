import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { GoogleGenAI } from "@google/genai";
import Busboy from "busboy";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const geminiApiKey = defineSecret("GEMINI_API_KEY");

if (!getApps().length) {
  initializeApp();
}

export const analyzeReceipt = onRequest(
  { secrets: [geminiApiKey], cors: true, timeoutSeconds: 60, invoker: "public" },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }

    if (!req.headers["content-type"]?.includes("multipart/form-data")) {
      res.status(400).json({ error: "Content-Type must be multipart/form-data" });
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing or invalid Authorization header" });
      return;
    }

    const idToken = authHeader.slice("Bearer ".length);
    try {
      await getAuth().verifyIdToken(idToken);
    } catch (error) {
      console.error("Auth token verification failed:", error);
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    // Parse multipart/form-data to extract the image file
    const busboy = Busboy({ headers: req.headers });
    const fileChunks: Buffer[] = [];
    let mimeType = "image/jpeg";

    busboy.on("file", (_field, file, info) => {
      mimeType = info.mimeType;
      file.on("data", (chunk: Buffer) => fileChunks.push(chunk));
    });

    try {
      await new Promise<void>((resolve, reject) => {
        busboy.on("finish", resolve);
        busboy.on("error", reject);

        // In Firebase Functions the request stream may already be buffered in rawBody.
        if (req.rawBody && req.rawBody.length > 0) {
          busboy.end(req.rawBody);
        } else {
          req.pipe(busboy);
        }
      });
    } catch (error) {
      console.error("Multipart parse error:", error);
      res.status(400).json({ error: "Invalid or incomplete multipart form data" });
      return;
    }

    if (!fileChunks.length) {
      res.status(400).json({ error: "No image provided" });
      return;
    }

    const apiKey = geminiApiKey.value();
    if (!apiKey) {
      res.status(500).json({ error: "Gemini API key is not configured" });
      return;
    }

    try {
      const genAI = new GoogleGenAI({ apiKey });
      const prompt = `
        Analyze this receipt image and extract information in JSON format:
        {
          "amount": number,
          "merchant": string,
          "date": "YYYY-MM-DD",
          "category": "one of: Food, Transport, Housing, Entertainment, Utilities, Shopping, Health, Income",
          "type": "expense" or "income"
        }
        Only return the JSON object. No markdown, no extra text.
      `;

      const imageBuffer = Buffer.concat(fileChunks);

      const result = await genAI.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  data: imageBuffer.toString("base64"),
                  mimeType,
                },
              },
            ],
          },
        ],
      });

      const text = result.text ?? "";
      const cleanedText = text.replace(/```json|```/g, "").trim();
      res.json(JSON.parse(cleanedText));
    } catch (error: unknown) {
      console.error("AI Analysis Error:", error);
      if (error instanceof Error && error.message.includes("429")) {
        res.status(429).json({ error: "AI rate limit exceeded. Please try again later." });
      } else {
        res.status(500).json({ error: "Failed to analyze receipt" });
      }
    }
  }
);

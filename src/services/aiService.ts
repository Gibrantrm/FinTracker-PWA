import { auth } from "../lib/firebase";

export async function parseReceiptImage(file: File) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("You must be signed in to scan receipts");
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch("/api/analyze-receipt", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to analyze receipt");
  }

  return response.json();
}

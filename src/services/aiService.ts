export async function parseReceiptImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch("/api/analyze-receipt", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to analyze receipt");
  }

  return response.json();
}

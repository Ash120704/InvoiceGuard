import { extractInvoice } from "../../../lib/extract";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const file = formData.get("invoice");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "No invoice uploaded" },
        { status: 400 }
      );
    }

    if (formData.get("consent") !== "yes") {
      return Response.json(
        { error: "Fictional data confirmation required" },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > 4 * 1024 * 1024) {
      return Response.json(
        { error: "Choose a file between 1 byte and 4 MB" },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());

    let mimeType = "";

    if (bytes.subarray(0, 5).toString() === "%PDF-") {
      mimeType = "application/pdf";
    } else if (
      bytes.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
    ) {
      mimeType = "image/png";
    } else if (
      bytes[0] === 255 &&
      bytes[1] === 216 &&
      bytes[2] === 255
    ) {
      mimeType = "image/jpeg";
    } else if (
      bytes.subarray(0, 4).toString() === "RIFF" &&
      bytes.subarray(8, 12).toString() === "WEBP"
    ) {
      mimeType = "image/webp";
    }

    if (!mimeType) {
      return Response.json(
        { error: "Unsupported file format" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Gemini API key is missing" },
        { status: 503 }
      );
    }

    const result = await extractInvoice(bytes, mimeType);

    return Response.json({
  ...result,
  mimeType
});

  } catch (error) {
     console.error("Gemini Error:", error);

  return Response.json(
    {
      error: "Extraction failed. Check the terminal."
    },
    { status: 500 }
  );
}
}
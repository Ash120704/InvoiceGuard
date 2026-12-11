import { GoogleGenAI } from "@google/genai";
import { createHash } from "node:crypto";
import { extractionPrompt, invoiceSchema } from "./prompt";
import { cleanInvoice } from "./coerce";

export async function extractInvoice(
  bytes: Buffer,
  mimeType: string
) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Gemini API key is missing");
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey
  });

  const response = await ai.models.generateContent({
    model:
      process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",

    contents: [
      {
        role: "user",

        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: bytes.toString("base64")
            }
          },
          {
            text: extractionPrompt
          }
        ]
      }
    ],

    config: {
      temperature: 0,
      responseMimeType: "application/json",
      responseJsonSchema: invoiceSchema
    }
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  const invoice = cleanInvoice(
  JSON.parse(response.text)
);

  const hash = createHash("sha256")
    .update(bytes)
    .digest("hex");

  return {
    invoice,
    hash
  };
}
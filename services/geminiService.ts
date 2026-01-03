
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export const transformToSketch = async (
  base64Image: string,
  mimeType: string
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Clean base64 string (remove data:image/xxx;base64,)
  const imageData = base64Image.split(',')[1];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: imageData,
              mimeType: mimeType,
            },
          },
          {
            text: "Transform this photo into a professional, high-quality pencil sketch. Use realistic graphite textures, soft shading, and fine lines. Ensure the final result is a monochromatic pencil drawing on a clean white paper background. Do not add any text or borders.",
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    if (!response.candidates?.[0]?.content?.parts) {
      throw new Error("Failed to generate sketch content.");
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in the AI response.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

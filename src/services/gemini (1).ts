import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateReunionImage(childImageBase64: string, adultImageBase64: string) {
  const model = "gemini-2.5-flash-image";
  
  const prompt = `Create a realistic, high-quality, heartwarming photograph of two people hugging. 
  The first person is the child shown in the first uploaded image. 
  The second person is the adult shown in the second uploaded image. 
  They are the same person at different stages of their life. 
  The background must be pure white with soft, professional studio lighting. 
  The embrace should feel warm, emotional, and natural. 
  Maintain the facial features and characteristics from both reference images to ensure they look like the same person.`;

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        {
          inlineData: {
            data: childImageBase64.split(',')[1],
            mimeType: "image/png",
          },
        },
        {
          inlineData: {
            data: adultImageBase64.split(',')[1],
            mimeType: "image/png",
          },
        },
        {
          text: prompt,
        },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("No image was generated. Please try again.");
}

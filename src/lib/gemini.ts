import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function generateProfileSuggestions(description: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Based on this user description: "${description}", suggest 3 creative and diverse profile picture concepts. 
    Return the result as a JSON array of strings, where each string is a short descriptive prompt for an image generator.
    Example: ["A minimalist watercolor portrait of a woman with glasses", "A futuristic cyberpunk avatar with neon accents"]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from the response
    const jsonMatch = text.match(/\[.*\]/s);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return ["A friendly family-oriented avatar", "A professional portrait", "A creative artistic sketch"];
  } catch (error) {
    console.error("Error generating profile suggestions:", error);
    return ["A friendly family-oriented avatar", "A professional portrait", "A creative artistic sketch"];
  }
}

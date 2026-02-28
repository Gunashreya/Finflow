import { GoogleGenAI } from "@google/genai";
import { Transaction, AIAdvice } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getFinanceAdvice(
  balance: number,
  recentTransactions: Transaction[],
  threshold: number
): Promise<AIAdvice> {
  const prompt = `
    As a professional financial advisor, analyze the following financial data and provide advice.
    
    Current Balance: $${balance}
    Low Balance Threshold: $${threshold}
    Recent Transactions:
    ${recentTransactions.map(t => `- ${t.date}: ${t.type === 'income' ? '+' : '-'}$${t.amount} (${t.category}: ${t.description})`).join('\n')}
    
    Based on this, should the user "spend", "save", or be in "caution" mode? 
    
    Status Guidelines:
    - "spend": Balance is healthy, recent spending is low relative to income.
    - "save": Balance is approaching threshold or spending is high.
    - "caution": Balance is below or very near threshold, or there's a sudden spike in expenses.
    
    Response Requirements:
    - "message": A very short (max 6 words), actionable summary (e.g., "Cut back on dining out").
    - "reasoning": Detailed context explaining the "why" based on specific transaction patterns or balance levels.
    - If status is "caution", the message MUST clearly explain the immediate risk or necessary action.
    
    Return the response in JSON format with the following structure:
    {
      "status": "save" | "spend" | "caution",
      "message": "A short, catchy advice message",
      "reasoning": "A brief explanation of why"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AIAdvice;
  } catch (error) {
    console.error("AI Advice Error:", error);
    return {
      status: 'caution',
      message: "Unable to get AI advice right now.",
      reasoning: "There was an error connecting to the financial advisor service."
    };
  }
}

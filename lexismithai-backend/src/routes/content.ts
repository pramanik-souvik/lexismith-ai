import { Router } from "express";
import OpenAI from "openai";
import prisma from "../prisma/client";
import dotenv from "dotenv";

dotenv.config();

const router = Router();

// --- Initialize OpenAI ---
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// --- Helper: Generate Content ---
async function generateAIContent(prompt: string, contentType: string) {
  // 1️⃣ Try OpenAI
  try {
    console.log("🧠 Using OpenAI (gpt-4o-mini)...");
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful AI content generator." },
        {
          role: "user",
          content: `Create a ${contentType} for this prompt: ${prompt}`,
        },
      ],
    });

    const text = response.choices?.[0]?.message?.content?.trim();
    if (text) return text;

    throw new Error("OpenAI returned no content");
  } catch (err: any) {
    console.warn("⚠️ OpenAI failed:", err.message);
  }

  // 2️⃣ Fallback: Local Formation System
  console.log("📝 Using local fallback formation...");

  return `
=== ${contentType.toUpperCase()} DRAFT ===

Prompt: ${prompt}

## Introduction
This ${contentType} is based on the topic "${prompt}". It aims to provide clarity, depth, and insight in a structured and engaging format.

## Main Discussion
1. Define and explain what "${prompt}" means.
2. Discuss its current importance or relevance.
3. Present practical examples or implications.

## Conclusion
To summarize, "${prompt}" stands as an important concept worth exploring further.

*(Generated in fallback mode — AI service unavailable or quota exceeded)*
  `.trim();
}

// --- API Route ---
router.post("/generate-content", async (req, res) => {
  try {
    const { userId, prompt, contentType } = req.body;

    if (!userId || !prompt || !contentType) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Generate via OpenAI or fallback
    const generatedText = await generateAIContent(prompt, contentType);

    // Save to DB
    const content = await prisma.contentGeneration.create({
      data: {
        userId,
        prompt,
        contentType,
        content: generatedText,
      },
    });

    res.json({ content });
  } catch (error: any) {
    console.error("❌ Error generating content:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
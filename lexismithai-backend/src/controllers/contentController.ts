import { Request, Response } from "express";
import axios from "axios";
import prisma from "../prisma/client";

export const generateContent = async (req: Request, res: Response) => {
  try {
    const { userId, prompt, contentType, tone } = req.body;

    if (!prompt || !userId) {
      return res.status(400).json({ error: "Prompt and userId are required" });
    }

    // Call OpenAI GPT-4
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4",
        messages: [
          {
            role: "user",
            content: `Generate a ${contentType} in ${tone} tone for this prompt: ${prompt}`,
          },
        ],
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const generatedContent = response.data.choices[0].message.content;

    // Save in DB
    const saved = await prisma.contentGeneration.create({
      data: {
        userId,
        prompt,
        contentType,
        content: generatedContent,
      },
    });

    res.json({ content: generatedContent, id: saved.id });
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Failed to generate content" });
  }
};
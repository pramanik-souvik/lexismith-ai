"use client";

import { useState } from "react";
import axios from "axios";
import ChatBubble from "./ChatBubble";

type Message = {
  id: string;
  content: string;
  sender: "user" | "ai";
};

export default function ContentGenerator() {
  const [prompt, setPrompt] = useState("");
  const [contentType, setContentType] = useState("blog-post");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: prompt,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        "http://localhost:5001/api/generate-content",
        {
          userId: 1,
          prompt: userMessage.content,
          contentType,
        }
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.data.content.content,
        sender: "ai",
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate content. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="content-generator-card"
      style={{
        maxWidth: "700px",
        margin: "2rem auto",
        padding: "2rem",
        borderRadius: "20px",
        boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
        background: "#ffffff",
      }}
    >
      <h2 style={{ textAlign: "center", fontSize: "1.75rem", marginBottom: "1.5rem", fontWeight: 700 }}>
        AI Content Generator
      </h2>

      <div className="chat-container" style={{ marginBottom: "1.5rem" }}>
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg.content} sender={msg.sender} />
        ))}
      </div>

      <textarea
        placeholder="Enter your prompt..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        style={{
          width: "100%",
          padding: "0.8rem 1rem",
          borderRadius: "12px",
          border: "1px solid #dcdde1",
          marginBottom: "1rem",
          outline: "none",
          fontSize: "1rem",
          transition: "border 0.2s ease, box-shadow 0.2s ease",
        }}
        onFocus={(e) => e.currentTarget.style.borderColor = "#4cd137"}
        onBlur={(e) => e.currentTarget.style.borderColor = "#dcdde1"}
      />

      <select
        value={contentType}
        onChange={(e) => setContentType(e.target.value)}
        style={{
          width: "100%",
          padding: "0.8rem 1rem",
          borderRadius: "12px",
          border: "1px solid #dcdde1",
          marginBottom: "1rem",
          fontSize: "1rem",
          outline: "none",
          transition: "border 0.2s ease, box-shadow 0.2s ease",
        }}
        onFocus={(e) => e.currentTarget.style.borderColor = "#4cd137"}
        onBlur={(e) => e.currentTarget.style.borderColor = "#dcdde1"}
      >
        <option value="blog-post">Blog Post</option>
        <option value="social-post">Social Media Post</option>
        <option value="email">Email</option>
        <option value="ad-copy">Ad Copy</option>
      </select>

      <button
        onClick={handleGenerate}
        disabled={loading}
        style={{
          width: "100%",
          padding: "0.8rem 1.2rem",
          borderRadius: "12px",
          border: "none",
          background: "#4cd137",
          color: "#fff",
          fontWeight: 600,
          cursor: "pointer",
          transition: "background 0.2s ease, transform 0.1s ease",
        }}
        onMouseOver={(e) => e.currentTarget.style.background = "#44bd32"}
        onMouseOut={(e) => e.currentTarget.style.background = "#4cd137"}
      >
        {loading ? "Generating..." : "Generate"}
      </button>

      {error && <p style={{ color: "red", marginTop: "1rem" }}>{error}</p>}
    </div>
  );
}
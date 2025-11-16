"use client";

import { useState, useEffect } from "react";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  // Avoid SSR hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load model on mount
  useEffect(() => {
    async function loadModel() {
      try {
        const res = await fetch("http://127.0.0.1:8000/load_model");
        if (!res.ok) throw new Error("Failed to load model");
        await res.json();
        setModelLoaded(true);
        console.log("Model loaded successfully");
      } catch (err) {
        console.error("Error loading model:", err);
      }
    }

    loadModel();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!input && !image) return;

    if (!modelLoaded) {
      alert("Model is not loaded yet. Please wait.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("text", input);
    if (image) formData.append("picture", image);

    try {
      const res = await fetch("http://127.0.0.1:8000/process", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Backend error");

      const data = await res.json();
      console.log("Backend JSON:", data);

      // Decode base64 annotated image
      let imageURL = null;
      if (data.annotated_image) {
        const byteCharacters = atob(data.annotated_image);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "image/png" });
        imageURL = URL.createObjectURL(blob);
      }

      setMessages((prev) => [
        ...prev,
        { role: "user", content: input },
        {
          role: "assistant",
          content: "Annotated Image Ready",
          image: imageURL,
          python: data.python_object,
        },
      ]);
    } catch (err) {
      console.error("Error fetching annotated image:", err);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: input },
        { role: "assistant", content: "Error: could not get response from API." },
      ]);
    }

    setInput("");
    setImage(null);
    setLoading(false);
  }

  if (!mounted) return null;

  return (
    <div className="chatContainer">
      <div className="messagesContainer">
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "assistant" ? "systemMessage" : "userMessage"}
          >
            {m.image && (
              <div className="imageWrapper">
                <img
                  src={m.image}
                  alt="Annotated result"
                  width={400}
                  height={400}
                  className="uploadedImage"
                />
              </div>
            )}

            {m.python && (
              <pre className="messageMetadata">
                {JSON.stringify(m.python, null, 2)}
              </pre>
            )}

            <div className="MessageContent">{m.content}</div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="inputForm">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          className="inputField"
        />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about the image…"
          className="inputField"
        />

        <button type="submit" disabled={loading || !modelLoaded}>
          {loading ? "Processing…" : !modelLoaded ? "Loading Model…" : "Send"}
        </button>
      </form>
    </div>
  );
}

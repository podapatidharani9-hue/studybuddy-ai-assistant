import { useState } from "react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const questionText = input;

    setMessages((prev) => [
      ...prev,
      { type: "user", text: questionText },
      { type: "ai", text: "Thinking..." }
    ]);

    setInput("");
    setLoading(true);

    try {
      const res = await fetch("https://studybuddy-ai-assistant.onrender.com/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ question: questionText })
      });

      const data = await res.json();

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          type: "ai",
          text: data.answer
        };
        return updated;
      });
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          type: "ai",
          text: "Error connecting to server ❌"
        };
        return updated;
      });
    }

    setLoading(false);
  };

  const handlePDF = async (e) => {
    const file = e.target.files[0];
    if (!file || loading) return;

    setMessages((prev) => [
      ...prev,
      { type: "user", text: `Uploaded PDF: ${file.name}` },
      { type: "ai", text: "Reading and summarizing PDF..." }
    ]);

    setLoading(true);

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const res = await fetch("https://studybuddy-ai-assistant.onrender.com/ask", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          type: "ai",
          text: data.summary
        };
        return updated;
      });
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          type: "ai",
          text: "PDF upload error ❌"
        };
        return updated;
      });
    }

    setLoading(false);
  };

  return (
    <div className="app">
      <div className="sidebar">
        <h2>📚 StudyBuddy</h2>
        <p>Your AI study partner</p>

        <label className="uploadBtn">
          Upload PDF
          <input type="file" accept="application/pdf" onChange={handlePDF} />
        </label>
      </div>

      <div className="main">
        <div className="header">
          <h1>StudyBuddy AI Assistant</h1>
          <p>Ask doubts, summarize PDFs, and study smarter.</p>
        </div>

        <div className="chatBox">
          {messages.length === 0 && (
            <div className="welcome">
              <h2>Welcome to StudyBuddy 👋</h2>
              <p>Ask a question or upload a PDF to summarize.</p>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={msg.type === "user" ? "message user" : "message ai"}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div className="inputArea">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask StudyBuddy anything..."
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
          />

          <button onClick={handleSend} disabled={loading}>
            {loading ? "Wait..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
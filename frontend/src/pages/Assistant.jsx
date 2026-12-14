import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useState, useEffect, useRef } from "react";
import { Bot, Send, User, Sparkles, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Assistant() {

  const { user, loading: authLoading } = useAuth();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  const suggestions = [
    "What is a black hole?",
    "Can humans live on Mars?",
    "How big is the universe?",
    "Explain the solar system in Urdu."
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  async function sendMessage(text) {

    const question = text.trim();

    if (!question || loading || !user) return;

    setMessages(previous => [
      ...previous,
      {
        role: "user",
        content: question
      }
    ]);

    setMessage("");
    setLoading(true);

    try {

      const response = await api.post(
        "/assistant/chat",
        { message: question },
        { timeout: 60000 }
      );

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content: response.data.reply
        }
      ]);

    } catch (error) {

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content:
            error.response?.data?.message ||
            "Unable to connect to COSMOS AI."
        }
      ]);

    } finally {
      setLoading(false);
    }
  }

  if (authLoading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return (
      <section className="assistant-page">

        <h1>COSMOS AI Assistant</h1>

        <p>Please login to access the AI Assistant.</p>

        <Link className="login-btn" to="/login">
          Login
        </Link>

      </section>
    );
  }

  return (

    <section className="assistant-page">

      <p className="tagline">
        AI POWERED SPACE EXPLORATION
      </p>

      <h1>COSMOS AI Assistant</h1>

      <p className="assistant-subtitle">
        Explore the mysteries of the universe with AI.
      </p>

      <div className="assistant-container">

        <div className="assistant-header">

          <div className="assistant-avatar">
            <Bot size={28} />
          </div>

          <div>
            <h3>COSMOS AI</h3>
            <small>Powered by Groq</small>
          </div>

          <button
            className="clear-chat"
            title="Clear chat"
            aria-label="Clear chat"
            disabled={loading}
            onClick={() => setMessages([])}
          >
            <Trash2 size={20} />
          </button>

        </div>

        <div className="assistant-messages">

          {messages.length === 0 && (

            <div className="assistant-welcome">

              <Sparkles size={45} />

              <h2>Explore the Universe</h2>

              <p>
                Ask me about planets, stars,
                galaxies or space exploration.
              </p>

              <div className="assistant-suggestions">

                {suggestions.map(question => (

                  <button
                    key={question}
                    disabled={loading}
                    onClick={() => sendMessage(question)}
                  >
                    {question}
                  </button>

                ))}

              </div>

            </div>

          )}

          {messages.map((item, index) => (

            <div
              key={index}
              className={`chat-message ${item.role}`}
            >

              <div className="chat-avatar">

                {item.role === "user"
                  ? <User size={20} />
                  : <Bot size={20} />}

              </div>

              {/* Markdown Formatted AI Response */}

              <div className="chat-bubble" dir="auto">

                {item.role === "assistant" ? (

                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    skipHtml
                  >
                    {item.content}
                  </ReactMarkdown>

                ) : (

                  item.content

                )}

              </div>

            </div>

          ))}

          {loading && (

            <div className="chat-message assistant">

              <div className="chat-avatar">
                <Bot size={20} />
              </div>

              <div className="chat-bubble">
                COSMOS AI is thinking...
              </div>

            </div>

          )}

          <div ref={bottomRef} />

        </div>

        <form
          className="assistant-input"
          onSubmit={event => {
            event.preventDefault();
            sendMessage(message);
          }}
        >

          <input
            type="text"
            placeholder="Ask anything about space..."
            value={message}
            maxLength={2000}
            onChange={event =>
              setMessage(event.target.value)
            }
          />

          <button
            type="submit"
            aria-label="Send message"
            disabled={loading || !message.trim()}
          >
            <Send size={22} />
          </button>

        </form>

        <p className="assistant-disclaimer">
          AI can make mistakes. Verify important scientific
          information. Avoid sharing personal information.
        </p>

      </div>

    </section>

  );
}
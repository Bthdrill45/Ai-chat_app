import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are a helpful, friendly, and knowledgeable AI assistant. Be concise yet thorough. Use markdown formatting where appropriate.`;

const WelcomePrompts = [
  "Explain quantum computing simply",
  "Write a haiku about the ocean",
  "Help me debug my Python code",
  "Plan a 3-day trip to Tokyo",
];

function Avatar({ role }) {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 13,
        fontWeight: 500,
        background:
          role === "assistant"
            ? "var(--color-background-info)"
            : "var(--color-background-secondary)",
        color:
          role === "assistant"
            ? "var(--color-text-info)"
            : "var(--color-text-secondary)",
        border: "0.5px solid var(--color-border-tertiary)",
      }}
    >
      {role === "assistant" ? "AI" : "U"}
    </div>
  );
}

function MessageBubble({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        flexDirection: isUser ? "row-reverse" : "row",
        alignItems: "flex-start",
        marginBottom: 20,
      }}
    >
      <Avatar role={msg.role} />
      <div
        style={{
          maxWidth: "72%",
          padding: "10px 14px",
          borderRadius: isUser
            ? "16px 4px 16px 16px"
            : "4px 16px 16px 16px",
          background: isUser
            ? "var(--color-background-info)"
            : "var(--color-background-secondary)",
          border: "0.5px solid var(--color-border-tertiary)",
          fontSize: 14,
          lineHeight: 1.65,
          color: "var(--color-text-primary)",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {msg.content}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 20 }}>
      <Avatar role="assistant" />
      <div
        style={{
          padding: "12px 16px",
          borderRadius: "4px 16px 16px 16px",
          background: "var(--color-background-secondary)",
          border: "0.5px solid var(--color-border-tertiary)",
          display: "flex",
          gap: 5,
          alignItems: "center",
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--color-text-tertiary)",
              display: "inline-block",
              animation: "bounce 1.2s ease-in-out infinite",
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function AIChatApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = (text || input).trim();
    if (!userText || loading) return;

    const userMsg = { role: "user", content: userText };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);

      const reply = data.content?.[0]?.text || "No response.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function clearChat() {
    setMessages([]);
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  const isEmpty = messages.length === 0;

  return (
    <>
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
        .prompt-chip:hover {
          background: var(--color-background-info) !important;
          border-color: var(--color-border-info) !important;
          color: var(--color-text-info) !important;
        }
        .send-btn:hover:not(:disabled) {
          background: var(--color-background-info) !important;
          border-color: var(--color-border-info) !important;
          color: var(--color-text-info) !important;
        }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .clear-btn:hover { color: var(--color-text-danger) !important; border-color: var(--color-border-danger) !important; }
        textarea:focus { outline: none; border-color: var(--color-border-secondary) !important; }
      `}</style>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: 600,
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)",
          overflow: "hidden",
          background: "var(--color-background-primary)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "14px 18px",
            borderBottom: "0.5px solid var(--color-border-tertiary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "var(--color-background-secondary)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#22c55e",
              }}
            />
            <span style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>
              AI Assistant
            </span>
            <span
              style={{
                fontSize: 11,
                padding: "2px 8px",
                borderRadius: 20,
                background: "var(--color-background-info)",
                color: "var(--color-text-info)",
                border: "0.5px solid var(--color-border-info)",
              }}
            >
              claude sonnet
            </span>
          </div>
          {messages.length > 0 && (
            <button
              className="clear-btn"
              onClick={clearChat}
              style={{
                background: "none",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-md)",
                color: "var(--color-text-secondary)",
                fontSize: 12,
                padding: "4px 10px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <i className="ti ti-trash" style={{ fontSize: 14 }} aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px 18px 8px",
          }}
        >
          {isEmpty ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                gap: 20,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "var(--color-background-info)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "0.5px solid var(--color-border-info)",
                }}
              >
                <i className="ti ti-sparkles" style={{ fontSize: 24, color: "var(--color-text-info)" }} aria-hidden="true" />
              </div>
              <div>
                <p style={{ fontSize: 16, fontWeight: 500, margin: "0 0 4px", color: "var(--color-text-primary)" }}>
                  How can I help?
                </p>
                <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: 0 }}>
                  Ask me anything or try a prompt below
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 400 }}>
                {WelcomePrompts.map((p) => (
                  <button
                    key={p}
                    className="prompt-chip"
                    onClick={() => sendMessage(p)}
                    style={{
                      background: "var(--color-background-secondary)",
                      border: "0.5px solid var(--color-border-tertiary)",
                      borderRadius: 20,
                      padding: "6px 14px",
                      fontSize: 12,
                      color: "var(--color-text-secondary)",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble key={i} msg={msg} />
              ))}
              {loading && <TypingIndicator />}
              {error && (
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "var(--border-radius-md)",
                    background: "var(--color-background-danger)",
                    border: "0.5px solid var(--color-border-danger)",
                    color: "var(--color-text-danger)",
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  <i className="ti ti-alert-circle" style={{ fontSize: 14, marginRight: 6, verticalAlign: -2 }} aria-hidden="true" />
                  {error}
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div
          style={{
            padding: "12px 14px",
            borderTop: "0.5px solid var(--color-border-tertiary)",
            display: "flex",
            gap: 10,
            alignItems: "flex-end",
            background: "var(--color-background-primary)",
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Message the AI… (Enter to send, Shift+Enter for newline)"
            rows={1}
            disabled={loading}
            style={{
              flex: 1,
              resize: "none",
              border: "0.5px solid var(--color-border-tertiary)",
              borderRadius: "var(--border-radius-md)",
              padding: "9px 12px",
              fontSize: 14,
              lineHeight: 1.5,
              fontFamily: "var(--font-sans)",
              background: "var(--color-background-secondary)",
              color: "var(--color-text-primary)",
              minHeight: 40,
              maxHeight: 120,
              overflowY: "auto",
            }}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 40,
              height: 40,
              borderRadius: "var(--border-radius-md)",
              border: "0.5px solid var(--color-border-tertiary)",
              background: "var(--color-background-secondary)",
              color: "var(--color-text-secondary)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.15s",
            }}
            aria-label="Send message"
          >
            <i className="ti ti-send-2" style={{ fontSize: 18 }} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
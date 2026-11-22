import { useState, useRef, useEffect, useCallback } from "react";
import { MessageSquare, X, ArrowUp } from "lucide-react";
import ReactMarkdown from "react-markdown";
import profile from "../../data/profile.json";

const TIMEOUT_MS = 30000;
const MAX_CHARS = 1000;

const markdown = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-4 mb-2 last:mb-0 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 last:mb-0 space-y-1">{children}</ol>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline text-[var(--primary)]">{children}</a>
  ),
};

function Bubble({ role, children }) {
  const mine = role === "user";
  return (
    <div
      className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed break-words ${
        mine
          ? "self-end bg-[var(--primary)] text-[var(--on-primary)] font-medium"
          : "self-start bg-[var(--surface)] border border-[var(--border)] text-[var(--text)]"
      }`}
    >
      {children}
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, status, open]);

  const request = useCallback(async (history, text) => {
    setStatus("loading");
    setError("");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || `Request failed (${res.status}).`);
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      setStatus("idle");
    } catch (err) {
      setError(
        err.name === "AbortError" ? "No reply after 30 seconds."
        : err instanceof TypeError ? "Couldn't reach the server. Check your connection."
        : err.message
      );
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const send = (raw) => {
    const text = raw.trim().slice(0, MAX_CHARS);
    if (!text || status === "loading") return;
    // A message that failed is replaced by the new one rather than sent as unanswered history.
    const history = status === "error" ? messages.slice(0, -1) : messages;
    setMessages([...history, { role: "user", content: text }]);
    setInput("");
    request(history, text);
  };

  const retry = () => request(messages.slice(0, -1), messages[messages.length - 1].content);

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label={`Chat about ${profile.name}`}
          className="fixed bottom-20 right-5 z-50 w-[360px] max-w-[calc(100vw-2.5rem)] flex flex-col rounded-xl border border-[var(--border-strong)] bg-[var(--card-blur)] backdrop-blur-xl shadow-2xl"
          style={{ height: "min(520px, calc(100dvh - 7rem))" }}
        >
          <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-[var(--border)]">
            <div>
              <p className="text-sm font-medium text-[var(--text)]">Ask about my work</p>
              <p className="text-xs text-[var(--muted)]">AI assistant answering from my resume</p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="p-1 rounded text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div
            ref={listRef}
            aria-live="polite"
            aria-busy={status === "loading"}
            className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3"
          >
            {messages.length === 0 && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-[var(--muted)]">
                  Ask about my projects, experience or skills. For anything important, email{" "}
                  <a href={`mailto:${profile.email}`} className="text-[var(--primary)] underline">me directly</a>.
                </p>
                <div className="flex flex-col items-start gap-2">
                  {profile.chatStarters.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => send(q)}
                      className="text-left text-xs px-3 py-2 rounded-md border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <Bubble key={i} role={m.role}>
                {m.role === "user" ? m.content : <ReactMarkdown components={markdown}>{m.content}</ReactMarkdown>}
              </Bubble>
            ))}

            {status === "loading" && <p className="text-xs text-[var(--muted)]">Thinking…</p>}

            {status === "error" && (
              <div role="alert" className="flex items-center gap-3 text-xs text-[var(--muted)]">
                <span>{error}</span>
                <button type="button" onClick={retry} className="text-[var(--primary)] underline cursor-pointer">
                  Retry
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 px-3 py-3 border-t border-[var(--border)]"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_CHARS}
              placeholder="Type a question"
              aria-label="Your question"
              className="flex-1 min-w-0 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || status === "loading"}
              aria-label="Send"
              className="h-8 w-8 flex items-center justify-center rounded-md bg-[var(--primary)] text-[var(--on-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowUp size={15} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat"}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 h-11 px-4 rounded-full border border-[var(--border-strong)] bg-[var(--card-blur)] backdrop-blur-md text-sm text-[var(--text)] shadow-lg hover:border-[var(--primary)] transition-colors cursor-pointer"
      >
        {open ? <X size={16} aria-hidden="true" /> : <MessageSquare size={16} aria-hidden="true" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask about my work"}</span>
      </button>
    </>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, RefreshCw, SendHorizonal, Sparkles, TriangleAlert, X } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Pip, splitMood, type PipMood } from "@/components/pip";
import { PipOrb } from "@/components/pip-orb";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import { learnerLevel, useLearner, weakTopics } from "@/lib/state/learner";
import { cn } from "@/lib/utils";

type Mode = "tutor" | "chat";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  mood?: PipMood;
  error?: string;
  retryTo?: string;
}

const EMPTY_THREADS: Record<Mode, Message[]> = { tutor: [], chat: [] };

const MODE_COPY: Record<
  Mode,
  { tab: string; status: string; greeting: string; prompts: string[] }
> = {
  tutor: {
    tab: "Tutor mode",
    status: "your study buddy",
    greeting:
      "Tutor mode on. Ask me anything about HTML, CSS, JS, React, Node or Postgres — or paste an error and we'll untangle it together.",
    prompts: [
      "Explain semantic HTML like I'm 12",
      "Give me a tiny flexbox exercise",
      "How does fetch() actually work?",
    ],
  },
  chat: {
    tab: "Just chat",
    status: "just hanging out",
    greeting:
      "No agenda needed here. Tell me how learning is going, ask a random web question, or just say hi.",
    prompts: ["I'm stuck on a bug. Where do I start?", "What should I build first?", "Tell me a joke about tags"],
  },
};

export function PipDock() {
  const pathname = usePathname() ?? "/";
  const hidden = pathname.startsWith("/learn/");
  const learner = useLearner();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("chat");
  const [threads, setThreads] = useState<Record<Mode, Message[]>>(EMPTY_THREADS);
  const [input, setInput] = useState("");
  const [busyMode, setBusyMode] = useState<Mode | null>(null);
  const [mood, setMood] = useState<PipMood>("happy");

  const idRef = useRef(0);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef<Mode | null>(null);

  const messages = threads[mode];

  /* Open via custom event from anywhere: tagling:open-pip { mode } */
  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ mode?: Mode }>).detail;
      if (detail?.mode === "tutor" || detail?.mode === "chat") setMode(detail.mode);
      setOpen(true);
    };
    window.addEventListener("tagling:open-pip", onOpen as EventListener);
    return () => window.removeEventListener("tagling:open-pip", onOpen as EventListener);
  }, []);

  /* Close if we navigate onto a lesson page (it has its own Pip rail). */
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busyMode, mode]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = useCallback(
    async (text: string, sendMode: Mode, addUser = true) => {
      const clean = text.trim();
      if (!clean || busyRef.current) return;

      const controller = new AbortController();
      abortRef.current?.abort();
      abortRef.current = controller;
      busyRef.current = sendMode;
      setBusyMode(sendMode);

      const history = threads[sendMode]
        .filter((m) => !m.error && m.content)
        .slice(-6)
        .map(({ role, content }) => ({ role, content: content.slice(0, 700) }));

      if (addUser) {
        const userMsg: Message = { id: ++idRef.current, role: "user", content: clean };
        setThreads((prev) => ({ ...prev, [sendMode]: [...prev[sendMode], userMsg] }));
      }
      if (sendMode === mode) setInput("");
      setMood("think");

      const append = (msg: Message) =>
        setThreads((prev) => ({ ...prev, [sendMode]: [...prev[sendMode], msg] }));

      try {
        const res = await fetch(apiUrl("/api/pip/chat"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: clean,
            mode: sendMode,
            level: learnerLevel(learner),
            weakTopics: weakTopics(learner),
            history,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { reply?: string };
        if (!res.ok || !data.reply) {
          throw new Error(apiErrorMessage(data, "Pip couldn't answer just now. Try again in a moment."));
        }
        const parsed = splitMood(data.reply);
        append({ id: ++idRef.current, role: "assistant", content: parsed.text, mood: parsed.mood });
        setMood(parsed.mood);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        append({
          id: ++idRef.current,
          role: "assistant",
          content: "",
          error:
            err instanceof Error && err.message
              ? err.message
              : "Pip couldn't answer just now. Try again in a moment.",
          retryTo: clean,
        });
        setMood("oops");
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        busyRef.current = null;
        setBusyMode(null);
      }
    },
    [learner, mode, threads],
  );

  function forgetErrorAndRetry(msg: Message) {
    if (!msg.retryTo) return;
    setThreads((prev) => ({
      ...prev,
      [mode]: prev[mode].filter((m) => m.id !== msg.id),
    }));
    // Drop the matching user line too so the retry doesn't duplicate it.
    setThreads((prev) => {
      const list = prev[mode];
      const lastUser = [...list].reverse().find((m) => m.role === "user" && m.content === msg.retryTo);
      return {
        ...prev,
        [mode]: lastUser ? list.filter((m) => m.id !== lastUser.id) : list,
      };
    });
    void ask(msg.retryTo, mode, true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void ask(input, mode);
  }

  function close() {
    setOpen(false);
    window.setTimeout(() => fabRef.current?.focus(), 0);
  }

  if (hidden) return null;

  return (
    <>
      {!open ? (
        <button
          ref={fabRef}
          type="button"
          className="pip-fab"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Chat with Pip"
        >
          <span className="pip-fab-face" aria-hidden>
            <Pip mood="wave" size={46} />
          </span>
          <span className="pip-fab-text">
            <span className="pip-fab-title">Ask Pip</span>
            <span className="pip-fab-sub">tutor or just chat</span>
          </span>
        </button>
      ) : null}

      {open ? (
        <div className="pip-dock-layer">
          <button
            type="button"
            className="pip-dock-backdrop"
            aria-label="Close Pip"
            tabIndex={-1}
            onClick={close}
          />
          <aside className="pip-dock" role="dialog" aria-modal="true" aria-label="Chat with Pip">
            <header className="pip-dock-head">
              <div className="pip-dock-id">
                <span className="pip-dock-avatar" aria-hidden>
                  <Pip mood={busyMode ? "think" : mood} size={58} />
                </span>
                <span className="pip-dock-idtext">
                  <strong>Pip</strong>
                  <span>{MODE_COPY[mode].status}</span>
                </span>
              </div>
              <button type="button" className="icon-btn icon-btn-sm" onClick={close} aria-label="Close chat">
                <X size={18} aria-hidden />
              </button>
            </header>

            <div className="pip-mode-tabs" role="tablist" aria-label="Chat mode">
              {(Object.keys(MODE_COPY) as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  className={cn("pip-mode-tab", mode === m && "is-active")}
                  onClick={() => setMode(m)}
                >
                  {m === "tutor" ? <Sparkles size={14} aria-hidden /> : <MessageCircle size={14} aria-hidden />}
                  {MODE_COPY[m].tab}
                </button>
              ))}
            </div>

            <div className="pip-dock-thread" ref={threadRef} aria-live="polite">
              {threads[mode].length === 0 ? (
                <div className="pip-welcome">
                  <div className="pip-welcome-art" aria-hidden>
                    <Pip mood={mode === "tutor" ? "listen" : "wave"} size={128} />
                  </div>
                  <p className="pip-welcome-text">{MODE_COPY[mode].greeting}</p>
                  <div className="pip-suggestions">
                    {MODE_COPY[mode].prompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="pip-suggestion"
                        disabled={busyMode !== null}
                        onClick={() => void ask(prompt, mode)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                threads[mode].map((m) => (
                  <div
                    key={m.id}
                    className={cn("chat-row", m.role === "user" ? "chat-row-user" : "chat-row-pip")}
                  >
                    {m.role === "assistant" ? (
                      <span className="chat-avatar" aria-hidden>
                        <Pip mood={m.error ? "oops" : (m.mood ?? "happy")} size={38} />
                      </span>
                    ) : null}
                    <div className={cn("chat-bubble", m.role === "user" ? "chat-bubble-user" : "chat-bubble-pip")}>
                      {m.error ? (
                        <div className="chat-error">
                          <p>
                            <TriangleAlert size={14} aria-hidden />
                            {m.error}
                          </p>
                          {m.retryTo ? (
                            <button
                              type="button"
                              className="chat-retry"
                              onClick={() => forgetErrorAndRetry(m)}
                              disabled={busyMode !== null}
                            >
                              <RefreshCw size={13} aria-hidden />
                              Try again
                            </button>
                          ) : null}
                        </div>
                      ) : m.role === "assistant" ? (
                        <Markdown text={m.content} />
                      ) : (
                        <p className="chat-user-text">{m.content}</p>
                      )}
                    </div>
                  </div>
                ))
              )}

              {busyMode === mode ? (
                <div className="chat-row chat-row-pip">
                  <span className="chat-avatar" aria-hidden>
                    <Pip mood="think" size={38} />
                  </span>
                  <div className="chat-bubble chat-bubble-pip chat-thinking" role="status">
                    <PipOrb size={46} />
                    <span>Pip is thinking…</span>
                  </div>
                </div>
              ) : null}
            </div>

            <form className="pip-dock-form" onSubmit={handleSubmit}>
              <label htmlFor="pip-dock-input" className="sr-only">
                Message Pip
              </label>
              <textarea
                id="pip-dock-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void ask(input, mode);
                  }
                }}
                placeholder={mode === "tutor" ? "Ask a question about the web…" : "Say hi to Pip…"}
                rows={1}
                maxLength={1800}
                className="pip-dock-input"
              />
              <button
                type="submit"
                className="btn btn-primary btn-icon"
                disabled={busyMode !== null || !input.trim()}
                aria-label="Send message"
              >
                <SendHorizonal size={17} aria-hidden />
              </button>
            </form>
            <p className="pip-dock-note">
              AI-generated replies can be wrong — verify code before shipping. Chats aren&apos;t stored on our
              servers.
            </p>
          </aside>
        </div>
      ) : null}
    </>
  );
}

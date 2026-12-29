"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Baby,
  ListTree,
  MessageCircle,
  RefreshCw,
  SendHorizonal,
  Telescope,
  TriangleAlert,
} from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Pip, splitMood, type PipMood } from "@/components/pip";
import { PipOrb } from "@/components/pip-orb";
import { apiErrorMessage, apiUrl } from "@/lib/api";
import {
  learnerLevel,
  lessonKey,
  saveNote,
  setAiChatNudged,
  useLearner,
  weakTopics,
} from "@/lib/state/learner";
import { cn } from "@/lib/utils";

type Task = "chat" | "eli12" | "summary" | "deeper";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  mood?: PipMood;
  error?: string;
  retryText?: string;
  retryTask?: Task;
}

const QUICK_ACTIONS: { task: Task; label: string; icon: typeof Baby }[] = [
  { task: "eli12", label: "Like I'm 12", icon: Baby },
  { task: "summary", label: "Summarise", icon: ListTree },
  { task: "deeper", label: "Go deeper", icon: Telescope },
];

const SUGGESTIONS = [
  "Explain the main idea of this lesson in your own words",
  "Give me a tiny exercise to practise this",
  "What mistake do beginners usually make here?",
];

const FALLBACK_ERROR =
  "Pip couldn't answer just now. Your lesson is still here — try again in a moment.";

interface Props {
  moduleSlug: string;
  lessonSlug: string;
  lessonTitle: string;
}

export function PipTutor({ moduleSlug, lessonSlug, lessonTitle }: Props) {
  const learner = useLearner();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mood, setMood] = useState<PipMood>("wave");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const idRef = useRef(0);
  const busyRef = useRef(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Fresh thread per lesson so answers stay on-topic.
  useEffect(() => {
    abortRef.current?.abort();
    busyRef.current = false;
    setBusy(false);
    setMessages([]);
    setInput("");
    setMood("wave");
  }, [moduleSlug, lessonSlug]);

  const send = useCallback(
    async (raw: string, task: Task = "chat") => {
      if (busyRef.current) return;
      const text = raw.trim();
      const shown = task === "chat" ? text : (raw || "this lesson");
      if (task === "chat" && !shown) return;

      setAiChatNudged();
      const userMsg: Message = {
        id: ++idRef.current,
        role: "user",
        content: task === "chat" ? shown : `[${shown}]`,
      };
      const history = messages
        .filter((m) => !m.error && m.content)
        .slice(-6)
        .map(({ role, content }) => ({ role, content: content.slice(0, 700) }));

      setMessages((prev) => [...prev, userMsg]);
      if (task === "chat") setInput("");
      setBusy(true);
      busyRef.current = true;
      setMood("think");
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(apiUrl("/api/ai/chat"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: shown,
            task,
            moduleSlug,
            lessonSlug,
            level: learnerLevel(learner),
            weakTopics: weakTopics(learner),
            history,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { reply?: string };
        if (!res.ok || !data.reply) {
          throw new Error(apiErrorMessage(data, FALLBACK_ERROR));
        }
        const parsed = splitMood(data.reply);
        setMessages((prev) => [
          ...prev,
          { id: ++idRef.current, role: "assistant", content: parsed.text, mood: parsed.mood },
        ]);
        setMood(parsed.mood);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setMessages((prev) => [
          ...prev,
          {
            id: ++idRef.current,
            role: "assistant",
            content: "",
            error: err instanceof Error && err.message ? err.message : FALLBACK_ERROR,
            retryText: raw,
            retryTask: task,
          },
        ]);
        setMood("oops");
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        busyRef.current = false;
        setBusy(false);
      }
    },
    [learner, lessonSlug, messages, moduleSlug],
  );

  function retry(msg: Message) {
    if (msg.retryText === undefined) return;
    setMessages((prev) => {
      const withoutError = prev.filter((m) => m.id !== msg.id);
      const lastUser = [...withoutError].reverse().find((m) => m.role === "user");
      return lastUser ? withoutError.filter((m) => m.id !== lastUser.id) : withoutError;
    });
    void send(msg.retryText, msg.retryTask ?? "chat");
  }

  return (
    <section className="pip-tutor" aria-label="Pip, your lesson tutor">
      <div className="pip-tutor-head">
        <span className="pip-tutor-avatar" aria-hidden>
          <Pip mood={busy ? "think" : mood} size={48} />
        </span>
        <span className="pip-tutor-id">
          <strong>Ask Pip</strong>
          <span>tutor for this lesson</span>
        </span>
        <span className="pip-tutor-status">
          <i aria-hidden />
          {busy ? "thinking" : "ready"}
        </span>
      </div>

      <div className="pip-tutor-quick" role="group" aria-label="Quick lesson actions">
        {QUICK_ACTIONS.map((a) => (
          <button
            key={a.task}
            type="button"
            className="pip-tutor-quick-btn"
            disabled={busy}
            onClick={() => void send(a.task, a.task)}
          >
            <a.icon size={13} aria-hidden />
            {a.label}
          </button>
        ))}
      </div>

      <div className="pip-tutor-thread" ref={scrollRef} aria-live="polite">
        {messages.length === 0 ? (
          <div className="pip-tutor-welcome">
            <span className="pip-tutor-welcome-art" aria-hidden>
              <Pip mood="listen" size={84} />
            </span>
            <p className="pip-tutor-welcome-text">
              I&apos;m reading <strong>{lessonTitle}</strong> with you. Stuck on a word, a line of code, or
              the whole idea? Ask me anything.
            </p>
            <div className="pip-tutor-suggestions">
              {SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="pip-tutor-suggestion"
                  disabled={busy}
                  onClick={() => void send(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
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
                    <button type="button" className="chat-retry" onClick={() => retry(m)} disabled={busy}>
                      <RefreshCw size={13} aria-hidden />
                      Try again
                    </button>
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

        {busy ? (
          <div className="chat-row chat-row-pip">
            <span className="chat-avatar" aria-hidden>
              <Pip mood="think" size={38} />
            </span>
            <div className="chat-bubble chat-bubble-pip chat-thinking" role="status">
              <PipOrb size={44} />
              <span>Pip is thinking…</span>
            </div>
          </div>
        ) : null}
      </div>

      <form
        className="pip-tutor-form"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input, "chat");
        }}
      >
        <label htmlFor="pip-tutor-input" className="sr-only">
          Ask Pip about this lesson
        </label>
        <textarea
          id="pip-tutor-input"
          ref={inputRef}
          className="pip-tutor-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(input, "chat");
            }
          }}
          placeholder="Ask about this lesson…"
          rows={1}
          maxLength={1800}
        />
        <button
          type="submit"
          className="btn btn-primary btn-icon"
          disabled={busy || !input.trim()}
          aria-label="Send to Pip"
        >
          <SendHorizonal size={16} aria-hidden />
        </button>
      </form>
      <p className="pip-tutor-note">
        <MessageCircle size={11} aria-hidden style={{ display: "inline", marginRight: 4, verticalAlign: "-1px" }} />
        AI answers can be wrong — check the code before you ship it. Chats aren&apos;t stored.
      </p>
    </section>
  );
}

export function NotesEditor({ moduleSlug, lessonSlug }: { moduleSlug: string; lessonSlug: string }) {
  const learner = useLearner();
  const key = lessonKey(moduleSlug, lessonSlug);
  const saved = learner.notes[key]?.text ?? "";
  const savedAt = learner.notes[key]?.updatedAt ?? null;
  const [text, setText] = useState(saved);
  const [flash, setFlash] = useState(false);

  // Reload the draft when the learner moves to another lesson.
  useEffect(() => {
    setText(learner.notes[lessonKey(moduleSlug, lessonSlug)]?.text ?? "");
    setFlash(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleSlug, lessonSlug]);

  function onSave() {
    saveNote(moduleSlug, lessonSlug, text);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 1800);
  }

  return (
    <section className="notes-card" aria-label="Lesson notes">
      <div className="notes-head">
        <strong>Your notes</strong>
        <span className="notes-save" role="status">
          {flash ? "saved ✓" : text !== saved ? "unsaved" : savedAt ? "saved" : "private"}
        </span>
      </div>
      <label htmlFor="lesson-notes" className="sr-only">
        Notes for this lesson
      </label>
      <textarea
        id="lesson-notes"
        className="notes-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Key ideas, questions, things to revisit…"
        maxLength={4000}
      />
      <div className="notes-foot" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span>
          {savedAt && text === saved
            ? `Saved ${new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} — syncs with your progress.`
            : "Notes are private to your learner key and sync with progress."}
        </span>
        <button type="button" className="btn btn-soft btn-sm" disabled={text === saved} onClick={onSave}>
          Save
        </button>
      </div>
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

/**
 * Dismissible follow-channels card for I3UKUN.
 *
 * Client-only and absent from the prerendered HTML: it returns null until opened, then
 * opens at most once per session after a 10s delay or the first meaningful scroll,
 * whichever comes first. Dismissing stores a timestamp and stays quiet for 30 days.
 */

const DISMISS_KEY = "tagling:follow-popup-dismissed";
const SESSION_KEY = "tagling:follow-popup-seen";
const QUIET_MS = 30 * 24 * 60 * 60 * 1000;
const OPEN_DELAY_MS = 10_000;

const CHANNELS = [
  {
    label: "Follow I3UKUN on WhatsApp",
    href: "https://whatsapp.com/channel/0029Vb9nfVTKgsO1Qf1P813i",
    tone: "mint",
  },
  {
    label: "I3UKUN on Telegram",
    href: "https://t.me/i6ukun",
    tone: "sky",
  },
  {
    label: "I3UKUN on YouTube",
    href: "https://youtube.com/@ibu-_-kun",
    tone: "coral",
  },
] as const;

const FOCUSABLE = 'a[href], button:not([disabled])';

export function FollowPopup() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const dismiss = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Storage can be unavailable in hardened browsers; closing still works for this visit.
    }
    setOpen(false);
  }, []);

  /* Arm the one-time opener after mount (never during SSR). */
  useEffect(() => {
    let quiet = false;
    let seen = false;
    try {
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
      quiet = Number.isFinite(dismissedAt) && dismissedAt > 0 && Date.now() - dismissedAt < QUIET_MS;
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // If storage is blocked the card can still appear once per page load.
    }
    if (quiet || seen) return;

    let fired = false;
    const show = () => {
      if (fired) return;
      fired = true;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore
      }
      setOpen(true);
    };

    const timer = window.setTimeout(show, OPEN_DELAY_MS);
    const onScroll = () => {
      const threshold = Math.min(320, Math.max(160, window.innerHeight * 0.35));
      if (window.scrollY > threshold) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* Dialog focus handling: focus Close on open, trap Tab, Escape closes, focus returns on close. */
  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const target = restoreRef.current;
        restoreRef.current = null;
        if (target && document.contains(target)) target.focus({ preventScroll: true });
      }
      return;
    }

    wasOpenRef.current = true;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const stops = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null,
      );
      if (stops.length === 0) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !root.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !root.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div className="follow-layer">
      <div className="follow-backdrop" aria-hidden="true" onClick={dismiss} />
      <div
        ref={dialogRef}
        className="follow-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="follow-title"
        aria-describedby="follow-copy"
      >
        <button ref={closeRef} type="button" className="follow-close" aria-label="Close" onClick={dismiss}>
          <X size={20} strokeWidth={2.5} aria-hidden />
        </button>
        <h2 id="follow-title" className="follow-title">
          Follow I3UKUN
        </h2>
        <p id="follow-copy" className="follow-copy">
          More from Tagling&apos;s maker on these channels.
        </p>
        <ul className="follow-list">
          {CHANNELS.map((channel) => (
            <li key={channel.href}>
              <a
                className={`follow-link follow-link-${channel.tone}`}
                href={channel.href}
                target="_blank"
                rel="noopener"
              >
                {channel.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="follow-note">Each link opens in a new tab.</p>
      </div>
    </div>
  );
}

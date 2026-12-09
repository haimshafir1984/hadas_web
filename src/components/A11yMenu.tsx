"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Visitor-side display preferences (kept in this browser only). They add classes on <html>;
// the matching rules live in globals.css under "accessibility".
const KEY = "ps-a11y";
type Prefs = { zoom: 0 | 1 | 2; contrast: boolean; links: boolean; calm: boolean };
const DEFAULTS: Prefs = { zoom: 0, contrast: false, links: false, calm: false };

function apply(p: Prefs) {
  const c = document.documentElement.classList;
  c.toggle("a11y-zoom1", p.zoom === 1);
  c.toggle("a11y-zoom2", p.zoom === 2);
  c.toggle("a11y-contrast", p.contrast);
  c.toggle("a11y-links", p.links);
  c.toggle("a11y-calm", p.calm);
}

export default function A11yMenu() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) {
        const p = { ...DEFAULTS, ...saved } as Prefs;
        setPrefs(p);
        apply(p);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const update = (next: Prefs) => {
    setPrefs(next);
    apply(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  const Toggle = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
    <button type="button" className="a11y-opt" aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );

  return (
    <div className="a11y">
      <button
        ref={btn}
        type="button"
        className="a11y-btn"
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-label="תפריט נגישות"
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="4.6" r="1.8" />
          <path d="M5 8.5l7 1.2 7-1.2M12 9.7V14m0 0l-3.2 6M12 14l3.2 6" />
        </svg>
      </button>
      {open && (
        <div id="a11y-panel" className="a11y-panel" role="dialog" aria-label="התאמות נגישות">
          <div className="a11y-head">
            <b>התאמות נגישות</b>
            <button type="button" className="a11y-x" aria-label="סגירה" onClick={() => { setOpen(false); btn.current?.focus(); }}>
              ×
            </button>
          </div>
          <div className="a11y-row">
            <Toggle on={prefs.zoom === 1} label="הגדלת טקסט" onClick={() => update({ ...prefs, zoom: prefs.zoom === 1 ? 0 : 1 })} />
            <Toggle on={prefs.zoom === 2} label="הגדלה נוספת" onClick={() => update({ ...prefs, zoom: prefs.zoom === 2 ? 0 : 2 })} />
          </div>
          <Toggle on={prefs.contrast} label="ניגודיות גבוהה" onClick={() => update({ ...prefs, contrast: !prefs.contrast })} />
          <Toggle on={prefs.links} label="הדגשת קישורים" onClick={() => update({ ...prefs, links: !prefs.links })} />
          <Toggle on={prefs.calm} label="עצירת תנועה ואנימציות" onClick={() => update({ ...prefs, calm: !prefs.calm })} />
          <button type="button" className="a11y-opt a11y-reset" onClick={() => update(DEFAULTS)}>
            איפוס
          </button>
          <Link className="a11y-link" href="/accessibility" onClick={() => setOpen(false)}>
            הצהרת נגישות
          </Link>
        </div>
      )}
    </div>
  );
}

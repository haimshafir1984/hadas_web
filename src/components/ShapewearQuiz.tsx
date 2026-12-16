"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/lib/toast-context";
import type { ShapeQuestion } from "@/lib/shapewear";

const OTHER = "אחר";

// Nothing is sent to or stored on our server: the answers only become a WhatsApp message
// (or copied text) that the visitor sends herself.
export default function ShapewearQuiz({ questions, measures, whatsapp }: { questions: ShapeQuestion[]; measures: string[]; whatsapp: string }) {
  const [picked, setPicked] = useState<Record<number, string[]>>({});
  const [other, setOther] = useState<Record<number, string>>({});
  const [sizes, setSizes] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState("");
  const { show } = useToast();

  const toggle = (i: number, option: string, multi: boolean) =>
    setPicked((cur) => {
      const list = cur[i] ?? [];
      if (!multi) return { ...cur, [i]: [option] };
      return { ...cur, [i]: list.includes(option) ? list.filter((o) => o !== option) : [...list, option] };
    });

  const message = () => {
    const out = ["שאלון התאמת מחטב — פרפר סגול", ""];
    questions.forEach((q, i) => {
      const answers = (picked[i] ?? []).map((a) => (a === OTHER && other[i]?.trim() ? `${OTHER}: ${other[i].trim()}` : a));
      if (answers.length) out.push(`${i + 1}. ${q.q}`, `   ${answers.join(", ")}`);
    });
    const filled = measures.map((m, i) => (sizes[i]?.trim() ? `${m}: ${sizes[i].trim()} ס״מ` : "")).filter(Boolean);
    if (filled.length) out.push("", "המידות שלי:", ...filled);
    if (notes.trim()) out.push("", `הערות: ${notes.trim()}`);
    return out.join("\n");
  };

  const answered = Object.values(picked).some((a) => a.length) || Object.values(sizes).some((s) => s.trim());

  const send = () => {
    if (!answered) return show("נא לסמן לפחות תשובה אחת");
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message())}`, "_blank", "noopener,noreferrer");
  };
  const copy = async () => {
    if (!answered) return show("נא לסמן לפחות תשובה אחת");
    try {
      await navigator.clipboard.writeText(message());
      show("התשובות הועתקו ✓");
    } catch {
      show("לא הצלחנו להעתיק");
    }
  };

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {questions.map((q, i) => (
        <fieldset className="shape-q" key={q.q}>
          <legend>
            <span className="shape-num" aria-hidden="true">{i + 1}</span>
            {q.q}
            {q.multi && <small> (אפשר לסמן כמה)</small>}
          </legend>
          <div className="shape-opts">
            {q.options.map((o) => (
              <label key={o} className="shape-opt">
                <input
                  type={q.multi ? "checkbox" : "radio"}
                  name={`q${i}`}
                  checked={(picked[i] ?? []).includes(o)}
                  onChange={() => toggle(i, o, q.multi)}
                />
                <span>{o}</span>
              </label>
            ))}
          </div>
          {(picked[i] ?? []).includes(OTHER) && (
            <input
              className="shape-input"
              aria-label={`פירוט: ${q.q}`}
              placeholder="פרטי כאן"
              maxLength={200}
              value={other[i] ?? ""}
              onChange={(e) => setOther((c) => ({ ...c, [i]: e.target.value }))}
            />
          )}
        </fieldset>
      ))}

      <fieldset className="shape-q">
        <legend>וכמובן — המידות שלך (בס״מ)</legend>
        <p className="shape-hint">
          לא חובה, אבל זה מדייק את ההתאמה. <Link href="/shapewear/measure" target="_blank">איך מודדים? (נפתח בחלון חדש)</Link>
        </p>
        <div className="shape-sizes">
          {measures.map((m, i) => (
            <label key={m}>
              <span>{i + 1}. {m}</span>
              <input className="shape-input" inputMode="decimal" maxLength={6} value={sizes[i] ?? ""} onChange={(e) => setSizes((c) => ({ ...c, [i]: e.target.value }))} />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="shape-notes">
        <span>עוד משהו שחשוב לך?</span>
        <textarea className="shape-input" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>

      <div className="shape-actions">
        {whatsapp ? (
          <button type="button" className="btn-v" onClick={send}>שליחה להדס בוואטסאפ</button>
        ) : (
          <button type="button" className="btn-v" onClick={copy}>העתקת התשובות</button>
        )}
      </div>
      <p className="shape-hint">התשובות והמידות לא נשמרות באתר. הן נשלחות רק אם תשלחי אותן.</p>
    </form>
  );
}

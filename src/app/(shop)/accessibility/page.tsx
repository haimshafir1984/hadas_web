import type { Metadata } from "next";
import Link from "next/link";
import { getTexts } from "@/lib/site-texts";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "הצהרת נגישות" };

export default async function AccessibilityPage() {
  const t = await getTexts();
  const wa = t["site.whatsapp"].replace(/\D/g, "");
  const paragraphs = t["a11y.statement"].split("\n").filter((l) => l.trim());
  return (
    <div className="wrap" style={{ paddingBottom: 60, maxWidth: 820 }}>
      <div className="crumb">
        <Link href="/">דף הבית</Link> ← הצהרת נגישות
      </div>
      <h1 style={{ fontSize: "clamp(26px,4vw,36px)" }}>{t["a11y.title"]}</h1>
      {paragraphs.map((l, i) => (
        <p key={i} style={{ color: "var(--ink-2)" }}>
          {l}
        </p>
      ))}
      <h2 style={{ fontSize: 22, marginTop: 28 }}>פנייה בנושא נגישות</h2>
      <p style={{ color: "var(--ink-2)" }}>{t["a11y.contact"]}</p>
      {wa && (
        <p>
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">
            כתיבה בוואטסאפ (נפתח בחלון חדש)
          </a>
        </p>
      )}
      <p style={{ fontSize: 13, color: "var(--ink-2)" }}>{t["a11y.updated"]}</p>
    </div>
  );
}

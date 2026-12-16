import type { Metadata } from "next";
import Link from "next/link";
import MeasureFigure from "@/components/MeasureFigure";
import { getTexts } from "@/lib/site-texts";
import { parseMeasureSteps, shapewearLinksOn } from "@/lib/shapewear";
import { lines } from "@/lib/text-parse";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  return { title: t["shape.measure.title"], robots: shapewearLinksOn(t) ? undefined : { index: false } };
}

export default async function ShapewearMeasurePage() {
  const t = await getTexts();
  return (
    <div className="wrap shape-page wide">
      <div className="crumb">
        <Link href="/">דף הבית</Link> ← <Link href="/c/under">הלבשה תחתונה</Link> ← {t["shape.measure.title"]}
      </div>
      <h1>{t["shape.measure.title"]}</h1>
      <p className="shape-hint">{t["shape.measure.intro"]}</p>

      <div className="shape-measure">
        <MeasureFigure />
        <ol className="shape-steps">
          {parseMeasureSteps(t["shape.measure.steps"]).map((s, i) => (
            <li key={s.title}>
              <span className="shape-num" aria-hidden="true">{i + 1}</span>
              <div>
                <b>{s.title}</b>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <h2>טיפים למדידה מדויקת</h2>
      <ul className="feat">
        {lines(t["shape.measure.tips"]).map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
      <div className="shape-actions">
        <Link className="btn-v" href="/shapewear/quiz">לשאלון התאמת מחטב</Link>
      </div>
    </div>
  );
}

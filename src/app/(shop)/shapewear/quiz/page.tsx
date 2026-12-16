import type { Metadata } from "next";
import Link from "next/link";
import ShapewearQuiz from "@/components/ShapewearQuiz";
import { getTexts } from "@/lib/site-texts";
import { parseMeasureSteps, parseShapeQuiz, shapewearLinksOn } from "@/lib/shapewear";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  // until the owner switches the pages on they are only for review through a direct link
  return { title: t["shape.quiz.title"], robots: shapewearLinksOn(t) ? undefined : { index: false } };
}

export default async function ShapewearQuizPage() {
  const t = await getTexts();
  return (
    <div className="wrap shape-page">
      <div className="crumb">
        <Link href="/">דף הבית</Link> ← <Link href="/c/under">הלבשה תחתונה</Link> ← {t["shape.quiz.title"]}
      </div>
      <h1>{t["shape.quiz.title"]}</h1>
      <p className="shape-hint">{t["shape.quiz.intro"]}</p>
      <ShapewearQuiz
        questions={parseShapeQuiz(t["shape.quiz.questions"])}
        measures={parseMeasureSteps(t["shape.measure.steps"]).map((s) => s.title)}
        whatsapp={t["site.whatsapp"].replace(/\D/g, "")}
      />
    </div>
  );
}

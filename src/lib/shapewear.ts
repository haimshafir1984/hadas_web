// Parsing and shared bits for the shapewear (מחטבים) fitting pages. Safe for client and server.
import { lines } from "./text-parse";

export type ShapeQuestion = { q: string; multi: boolean; options: string[] };
export type MeasureStep = { title: string; text: string };

/** "שאלה|תשובה|תשובה" per line; a leading * allows several answers. */
export function parseShapeQuiz(text: string): ShapeQuestion[] {
  return lines(text)
    .map((l) => l.split("|").map((c) => c.trim()).filter(Boolean))
    .filter((r) => r.length >= 3)
    .map(([q, ...options]) => ({ q: q.replace(/^\*\s*/, ""), multi: q.startsWith("*"), options }));
}

export function parseMeasureSteps(text: string): MeasureStep[] {
  return lines(text)
    .map((l) => l.split("|").map((c) => c.trim()))
    .filter((r) => r.length >= 2)
    .map((r) => ({ title: r[0], text: r.slice(1).join(" ") }));
}

/** Sub-category names that get the fitting links. */
export const isShapewear = (name?: string | null) => !!name && name.includes("מחטב");

/** The owner switches the in-site buttons on by writing "כן" in the texts page. */
export const shapewearLinksOn = (texts: Record<string, string>) => texts["shape.show"]?.trim() === "כן";

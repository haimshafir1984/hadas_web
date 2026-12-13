import { colorFromName } from "./format";

export type ParsedImageName = { sku: string; color: string | null; idx: number; unknownColor?: string };

/**
 * Product image file names:
 *   1035.jpg · 1035_2.jpg                  -> general images of model 1035
 *   1035_שחור.jpg · 1035-black_2.jpg       -> images of one colour
 * A hyphen separates only when a colour name follows it; otherwise it is part of the model number (100-492).
 */
export function parseImageName(fileName: string): ParsedImageName {
  let base = fileName.replace(/\.[^.]+$/, "").trim();
  let idx = 0;
  const num = base.match(/^(.*?)(?:[_ ]+(\d+)|\s*\((\d+)\))$/);
  if (num) {
    base = num[1].trim();
    idx = Math.max(0, Number(num[2] ?? num[3]) - 1);
  }
  // try each separator from the left, so two-word colours ("ורוד עתיק") are found whole
  for (const sep of base.matchAll(/[_ \-–]+/g)) {
    const color = colorFromName(base.slice(sep.index + sep[0].length));
    if (color) return { sku: base.slice(0, sep.index).trim(), color, idx };
  }
  const u = base.lastIndexOf("_");
  if (u > 0) return { sku: base.slice(0, u).trim(), color: null, idx, unknownColor: base.slice(u + 1).trim() };
  // "1035-תכלת": a Hebrew word after a hyphen is a colour we don't know, not part of the model number
  const he = base.match(/^(.*\d.*?)\s*[-–]\s*([\u05d0-\u05ea'׳ ]{2,})$/);
  if (he) return { sku: he[1].trim(), color: null, idx, unknownColor: he[2].trim() };
  return { sku: base, color: null, idx };
}

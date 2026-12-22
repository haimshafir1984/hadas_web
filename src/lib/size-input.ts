// Parses a typed size list: "1,2,3", "1-8" (numeric range), "S; M; L". Safe for client and server.
export function parseSizeList(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/[,;،\n]+/)) {
    const tok = raw.trim();
    if (!tok) continue;
    const m = tok.match(/^(\d{1,3})\s*[-–]\s*(\d{1,3})$/);
    if (m && Number(m[2]) >= Number(m[1]) && Number(m[2]) - Number(m[1]) <= 60) {
      for (let n = Number(m[1]); n <= Number(m[2]); n++) out.push(String(n));
    } else out.push(tok);
  }
  return Array.from(new Set(out));
}

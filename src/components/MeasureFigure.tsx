// Abstract line drawing of a headless dress form with the seven shapewear measurements.
// Deliberately schematic (see CLAUDE.md: no realistic bodies).
const A = "var(--violet)";
const B = "var(--coral)";

const AROUND = [
  { n: 1, y: 122, x1: 92, x2: 188, c: B },
  { n: 2, y: 160, x1: 101, x2: 179, c: A },
  { n: 3, y: 194, x1: 94, x2: 186, c: B },
  { n: 4, y: 232, x1: 83, x2: 197, c: A },
  { n: 5, y: 318, x1: 89, x2: 134, c: B },
];

function Badge({ x, y, n, c }: { x: number; y: number; n: number; c: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="11" fill="var(--card)" stroke={c} strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">{n}</text>
    </g>
  );
}

export default function MeasureFigure() {
  return (
    <svg viewBox="0 0 280 420" role="img" aria-label="איור של מנקן עם שבע נקודות המדידה, לפי המספרים ברשימה" className="shape-figure">
      <g fill="none" stroke="var(--ink-2)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* neck cap, shoulders, sides, hips and two short legs */}
        <path d="M128 30h24M132 30v22M148 30v22" />
        <path d="M132 52C116 60 96 62 80 70M148 52c16 8 36 10 52 18" />
        <path d="M80 70c2 22 8 36 12 52 4 14 9 24 9 38 0 20-14 44-18 72-3 30 3 90 8 140h41l8-96 8 96h41c5-50 11-110 8-140-4-28-18-52-18-72 0-14 5-24 9-38 4-16 10-30 12-52" />
      </g>

      {AROUND.map((m) => (
        <g key={m.n}>
          <path d={`M${m.x1} ${m.y}Q${(m.x1 + m.x2) / 2} ${m.y + 9} ${m.x2} ${m.y}`} fill="none" stroke={m.c} strokeWidth="2.5" strokeDasharray="5 4" />
          <Badge x={m.x1 - 16} y={m.y} n={m.n} c={m.c} />
        </g>
      ))}

      {/* 6: under-bust to crotch */}
      <path d="M222 122v158M216 122h12M216 280h12" fill="none" stroke={A} strokeWidth="2.5" />
      <Badge x={222} y={201} n={6} c={A} />
      {/* 7: under-bust to mid-thigh */}
      <path d="M254 122v232M248 122h12M248 354h12" fill="none" stroke={B} strokeWidth="2.5" />
      <Badge x={254} y={318} n={7} c={B} />
    </svg>
  );
}

"use client";

import { useState } from "react";
import { colorName } from "@/lib/format";
import { parseImageName, type ParsedImageName } from "@/lib/image-name";

type Item = ParsedImageName & { file: File; status: "ready" | "ok" | "ok-added" | "no-product" | "bad-color" | "error" };

async function shrink(file: File): Promise<File> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/webp", 0.85));
    return blob ? new File([blob], "image.webp", { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}

const PALETTE_EN: Record<string, string> = {
  שמנת: "cream", שחור: "black", "בז'": "beige", אפור: "gray", "ורוד עתיק": "pink", סגול: "purple",
  ירוק: "green", אדום: "red", כחול: "blue", חרדל: "mustard", לבן: "white", חום: "brown",
};

export default function BulkImages() {
  const [items, setItems] = useState<Item[]>([]);
  const [replace, setReplace] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);

  function pick(files: FileList | null) {
    if (!files) return;
    setItems(
      Array.from(files)
        .map((file): Item => {
          const parsed = parseImageName(file.name);
          return { file, ...parsed, status: parsed.unknownColor ? "bad-color" : "ready" };
        })
        // general images first, then colour by colour
        .sort((a, b) => a.sku.localeCompare(b.sku) || (a.color ?? "").localeCompare(b.color ?? "") || a.idx - b.idx),
    );
    setDone(0);
  }

  async function run() {
    setBusy(true);
    setDone(0);
    const bySku = new Map<string, Item[]>();
    items.filter((it) => it.status !== "bad-color").forEach((it) => bySku.set(it.sku, [...(bySku.get(it.sku) ?? []), it]));
    const next = [...items];
    for (const [sku, group] of bySku) {
      try {
        const images: { url: string; color: string | null }[] = [];
        for (const it of group) {
          const fd = new FormData();
          fd.append("file", await shrink(it.file));
          const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
          const j = await up.json();
          if (!up.ok) throw new Error(j.error || "upload");
          images.push({ url: j.urls[0], color: it.color });
        }
        const res = await fetch("/api/admin/import/images", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sku, images, replace }),
        });
        const added: string[] = res.ok ? ((await res.json()).addedColors ?? []) : [];
        group.forEach((it) => {
          const status = res.ok ? (it.color && added.includes(it.color) ? "ok-added" : "ok") : res.status === 404 ? "no-product" : "error";
          next[next.indexOf(it)] = { ...it, status };
        });
      } catch {
        group.forEach((it) => (next[next.indexOf(it)] = { ...it, status: "error" }));
      }
      setDone((d) => d + group.length);
      setItems([...next]);
    }
    setBusy(false);
  }

  const LABEL = { ready: "ממתין", ok: "הועלה", "ok-added": "הועלה, והצבע נוסף למוצר", "no-product": "אין מוצר עם מק״ט כזה", "bad-color": "צבע לא מוכר — לא יועלה", error: "שגיאה" };
  const sendable = items.filter((it) => it.status !== "bad-color").length;

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 800 }}>
      <div className="card" style={{ padding: 18 }}>
        <p style={{ margin: "0 0 12px", color: "var(--ink-2)" }}>
          בחרי הרבה תמונות בבת אחת. שם הקובץ קובע לאיזה מוצר הן שייכות: <b>BR-1001.jpg</b> לתמונה הראשית, <b>BR-1001_2.jpg</b>, <b>BR-1001_3.jpg</b> לתמונות נוספות. תמונות של צבע מסוים: <b>BR-1001_שחור.jpg</b> או <b>BR-1001_black_2.jpg</b> (שם הצבע בעברית או באנגלית). התמונות מוקטנות אוטומטית.
        </p>
        <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--ink-2)" }}>
          הצבעים: {Object.entries(PALETTE_EN).map(([he, en]) => `${he} (${en})`).join(" · ")}
        </p>
        <input type="file" accept="image/*" multiple onChange={(e) => pick(e.target.files)} />
        <label style={{ display: "block", margin: "12px 0" }}>
          <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> להחליף תמונות קיימות של אותו צבע (או תמונות כלליות, אם מעלים כלליות). אחרת מוסיף בסוף
        </label>
        <button className="btn-v" disabled={!sendable || busy} style={{ borderRadius: 10, padding: "9px 18px", fontSize: 14 }} onClick={run}>
          {busy ? `מעלה… ${done}/${sendable}` : `העלאת ${sendable} תמונות`}
        </button>
      </div>
      {items.length > 0 && (
        <div className="tw" style={{ maxHeight: 420, overflow: "auto" }}>
          <table className="atable">
            <thead>
              <tr>
                <th>קובץ</th>
                <th>מק״ט</th>
                <th>צבע</th>
                <th>מקום</th>
                <th>מצב</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td>{it.file.name}</td>
                  <td className="mono">{it.sku}</td>
                  <td>{it.color ? colorName(it.color) : it.unknownColor ?? "כללי"}</td>
                  <td>{it.idx + 1}</td>
                  <td style={{ color: it.status === "ok" || it.status === "ok-added" ? "#0a7459" : it.status === "ready" ? undefined : "#b3261e" }}>{LABEL[it.status]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/lib/toast-context";
import { colorName, discountPct, nis } from "@/lib/format";
import ProductGallery from "./ProductGallery";
import ProductCard from "./ProductCard";
import { BraSizeTable, ClothingSizeTable } from "./SizeCharts";
import { CheckIcon } from "./icons";
import type { ProductCardData } from "@/lib/types";
import type { Review } from "@/lib/text-parse";

export type ProductContent = {
  perks: string[];
  shipping: string;
  reviews: Review[];
  braRows: string[][];
  clothingRows: string[][];
};

export type ProductDetailData = {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  price: number;
  wasPrice: number | null;
  rating: number;
  ratingCount: number;
  stock: number;
  description: string | null;
  brand?: string | null;
  fabrics?: string[];
  features: string[];
  colors: string[];
  sizes: string[];
  outOfStockSizes: string[];
  badge: string | null;
  gradientIndex: number;
  images: { url: string; color?: string | null }[];
  shapewearLinks?: boolean;
};

export default function ProductDetail({
  product,
  related,
  parts = [],
  inSets = [],
  content,
}: {
  product: ProductDetailData;
  related: ProductCardData[];
  /** products this set is made of (bought separately) */
  parts?: ProductCardData[];
  /** sets this product is part of */
  inSets?: ProductCardData[];
  content: ProductContent;
}) {
  const firstAvailableSize = product.sizes.find((s) => !product.outOfStockSizes.includes(s)) ?? product.sizes[0];
  // open on a colour that actually has a picture
  const [color, setColor] = useState(
    () => product.colors.find((c) => product.images.some((i) => i.color === c)) ?? product.colors[0],
  );
  const [size, setSize] = useState(firstAvailableSize);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);
  const { addItem } = useCart();
  const { show } = useToast();

  const off = discountPct(product.price, product.wasPrice);
  const low = product.stock <= 6;
  const isBra = product.categoryId === "bras" && product.sizes.length > 6;

  // The generic clothing table (XS-XXL) says nothing about numeric sizes such as skirts 1-8, so it is hidden for them
  const hasSizeTable = isBra || product.sizes.some((sz) => content.clothingRows.some((r) => r[0] === sz));
  const tabs = [
    { i: 0, label: "מאפיינים" },
    ...(hasSizeTable ? [{ i: 1, label: "טבלת מידות" }] : []),
    { i: 2, label: "משלוח והחזרה" },
    ...(content.reviews.length ? [{ i: 3, label: `חוות דעת (${content.reviews.length})` }] : []),
  ];

  const doAdd = () => {
    if (!size) {
      show("נא לבחור מידה");
      return;
    }
    addItem(product.id, size, color, qty);
    show("נוסף לסל ✓");
  };

  useEffect(() => {
    const el = document.getElementById("sticky-buy");
    if (el) el.classList.add("show");
    return () => {
      if (el) el.classList.remove("show");
    };
  }, []);

  // the chosen colour's pictures; else the general ones; else whatever exists
  const ofColor = product.images.filter((i) => i.color === color);
  const general = product.images.filter((i) => !i.color);
  // the colour's own pictures, else the general ones, else everything, all paged through in the gallery
  const shown = ofColor.length ? ofColor : general.length ? general : product.images;
  const alt = ofColor.length ? `${product.name} בצבע ${colorName(color)}` : product.name;

  return (
    <div className="wrap">
      <div className="crumb">
        <Link href="/">דף הבית</Link> ← <Link href={`/c/${product.categoryId}`}>{product.categoryName}</Link> ←{" "}
        {product.name}
      </div>
      <div className="pdp">
        <div className="gal">
          <ProductGallery
            key={ofColor.length ? color : "all"}
            id={product.id}
            name={alt}
            gradientIndex={product.gradientIndex}
            images={shown}
          />
        </div>
        <div className="pdp-info">
          <div style={{ fontSize: 13, color: "var(--ink-2)", fontWeight: 500 }}>{product.categoryName}</div>
          <h1>{product.name}</h1>
          {product.ratingCount ? (
            <div className="stars" style={{ marginTop: 6 }} role="img" aria-label={`דירוג ${product.rating} מתוך 5, ${product.ratingCount} חוות דעת`}>
              <span aria-hidden="true" style={{ margin: 0, color: "inherit" }}>{"★".repeat(Math.round(product.rating))}</span>
              <span>
                {product.rating} · {product.ratingCount} חוות דעת
              </span>
            </div>
          ) : null}
          <div className="pricebox">
            <span className="now mono">{nis(product.price)}</span>
            {product.wasPrice ? (
              <>
                <span className="was mono" style={{ textDecoration: "line-through", color: "var(--ink-2)" }}>
                  {nis(product.wasPrice)}
                </span>
                <span className="off">{off}% הנחה</span>
              </>
            ) : null}
          </div>
          <div className="pay">3 תשלומים ללא ריבית · {nis(Math.round(product.price / 3))} לחודש · אשראי, ביט או פייפאל</div>
          <div className={`stock ${low ? "low" : ""}`}>
            <span className="dot" />
            {low ? `נותרו ${product.stock} יחידות במלאי` : "במלאי — נשלח תוך יום עסקים"}
          </div>
          <p style={{ color: "var(--ink-2)", marginTop: 12 }}>{product.description}</p>
          {(!!product.brand || !!product.fabrics?.length) && (
            <p style={{ color: "var(--ink-2)", fontSize: 14, margin: "6px 0 0" }}>
              {product.brand && <>מותג: {product.brand}</>}
              {product.brand && product.fabrics?.length ? " · " : ""}
              {product.fabrics?.length ? <>הרכב: {product.fabrics.join(", ")}</> : null}
            </p>
          )}

          <div className="lbl">
            <span id="lbl-color">צבע: {colorName(color)}</span>
          </div>
          <div className="swatches" role="group" aria-labelledby="lbl-color">
            {product.colors.map((c, i) => (
              <button
                key={c + i}
                className={`sw ${color === c ? "on" : ""}`}
                style={{ background: c }}
                aria-label={colorName(c)}
                title={colorName(c)}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                type="button"
              />
            ))}
          </div>

          <div className="lbl">
            <span id="lbl-size">מידה</span>
            <Link href="/size-guide">מדריך מידות ←</Link>
          </div>
          <div className="sizes" role="group" aria-labelledby="lbl-size">
            {product.sizes.map((s) => {
              const out = product.outOfStockSizes.includes(s);
              return (
                <button
                  key={s}
                  className={`size ${out ? "out" : ""} ${size === s && !out ? "on" : ""}`}
                  disabled={out}
                  aria-pressed={size === s && !out}
                  aria-label={out ? `${s} (אזל)` : s}
                  onClick={() => setSize(s)}
                  type="button"
                >
                  {s}
                </button>
              );
            })}
          </div>

          {product.shapewearLinks && (
            <div className="shape-links" style={{ marginBlock: "12px 0" }}>
              <Link href="/shapewear/measure" style={{ color: "var(--violet)", textDecoration: "underline" }}>איך למדוד למחטב</Link>
              <Link href="/shapewear/quiz" style={{ color: "var(--violet)", textDecoration: "underline" }}>לא בטוחה? שאלון התאמה</Link>
            </div>
          )}

          <div className="buy">
            <div className="qty">
              <button aria-label="פחות" onClick={() => setQty((q) => Math.max(1, q - 1))} type="button">
                −
              </button>
              <span aria-live="polite" aria-label={`כמות ${qty}`}>{qty}</span>
              <button aria-label="עוד" onClick={() => setQty((q) => q + 1)} type="button">
                +
              </button>
            </div>
            <button className="btn-v" onClick={doAdd} type="button">
              הוספה לסל · {nis(product.price)}
            </button>
          </div>

          <div className="perks">
            {content.perks.map((p, i) => (
              <div key={i}>
                <CheckIcon />
                <span>{p}</span>
              </div>
            ))}
          </div>

          <div className="tabs" role="tablist" aria-label="פרטי המוצר">
            {tabs.map((t, pos) => (
              <button
                key={t.i}
                id={`tab-${t.i}`}
                role="tab"
                aria-selected={tab === t.i}
                aria-controls={`tabp-${t.i}`}
                tabIndex={tab === t.i ? 0 : -1}
                className={`tab ${tab === t.i ? "on" : ""}`}
                onClick={() => setTab(t.i)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0; // RTL: left = next
                  if (!d) return;
                  e.preventDefault();
                  const j = (pos + d + tabs.length) % tabs.length;
                  setTab(tabs[j].i);
                  (e.currentTarget.parentElement?.children[j] as HTMLElement).focus();
                }}
                type="button"
              >
                {t.label}
              </button>
            ))}
          </div>
          <div id="tabp-0" role="tabpanel" aria-labelledby="tab-0" className={`tabp ${tab === 0 ? "on" : ""}`}>
            <ul className="feat">
              {product.features.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
          <div id="tabp-1" role="tabpanel" aria-labelledby="tab-1" className={`tabp ${tab === 1 ? "on" : ""}`}>{isBra ? <BraSizeTable rows={content.braRows} /> : <ClothingSizeTable rows={content.clothingRows} />}</div>
          <div id="tabp-2" role="tabpanel" aria-labelledby="tab-2" className={`tabp ${tab === 2 ? "on" : ""}`}>{content.shipping}</div>
          <div id="tabp-3" role="tabpanel" aria-labelledby="tab-3" className={`tabp ${tab === 3 ? "on" : ""}`}>
            {content.reviews.map((r, i) => (
              <div key={i} style={i < content.reviews.length - 1 ? { borderBottom: "1px solid var(--line)", paddingBottom: 12, marginBottom: 12 } : undefined}>
                <div className="stars">
                  <span aria-label={`${r.stars} כוכבים מתוך 5`} style={{ margin: 0, color: "inherit" }}>
                    {"★".repeat(r.stars)}
                    {"☆".repeat(5 - r.stars)}
                  </span>{" "}
                  <span>{r.name}, {r.when}</span>
                </div>
                <p style={{ margin: "4px 0 0" }}>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {parts.length > 0 && (
        <section className="section">
          <div className="sh">
            <h2>אפשר לקנות גם כל פריט בנפרד</h2>
          </div>
          <div className="grid">
            {parts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {inSets.length > 0 && (
        <section className="section">
          <div className="sh">
            <h2>אפשר לקנות גם כסט</h2>
          </div>
          <div className="grid">
            {inSets.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section">
          <div className="sh">
            <h2>לקוחות קנו גם</h2>
          </div>
          <div className="grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <div className="stickybuy" id="sticky-buy">
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{product.name}</div>
          <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{nis(product.price)}</div>
        </div>
        <button className="btn-v" onClick={doAdd} type="button">
          הוספה לסל
        </button>
      </div>
    </div>
  );
}

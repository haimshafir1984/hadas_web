"use client";

import { useRef, useState } from "react";
import ProductPh from "./ProductPh";
import TiltCard from "./TiltCard";

type Props = {
  id: string;
  name: string;
  gradientIndex: number;
  images: { url: string }[];
};

// One large picture, arrows / swipe / arrow keys to move between pictures, and clickable thumbnails.
// The parent gives it a new `key` when the chosen colour changes, so it restarts on the first picture.
export default function ProductGallery({ id, name, gradientIndex, images }: Props) {
  const [i, setI] = useState(0);
  const touchX = useRef<number | null>(null);
  const n = images.length;
  const go = (to: number) => setI(((to % n) + n) % n);

  if (!n) {
    return (
      <div className="pg">
        <TiltCard className="tilt-hero">
          <ProductPh id={id} name={name} gradientIndex={gradientIndex} />
        </TiltCard>
      </div>
    );
  }

  return (
    <div
      className="pg"
      role="group"
      aria-roledescription="גלריית תמונות"
      aria-label={`תמונות של ${name}`}
      tabIndex={0}
      onKeyDown={(e) => {
        // RTL: the left arrow moves forward
        if (e.key === "ArrowLeft") go(i + 1);
        else if (e.key === "ArrowRight") go(i - 1);
      }}
    >
      <div
        className="pg-stage"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || n < 2) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1); // swipe left = next (RTL)
        }}
      >
        <TiltCard className="tilt-hero">
          <div className="pg-main">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i].url} alt={n > 1 ? `${name} — תמונה ${i + 1} מתוך ${n}` : name} />
          </div>
        </TiltCard>
        {n > 1 && (
          <>
            <button type="button" className="pg-arrow next" onClick={() => go(i + 1)} aria-label="התמונה הבאה">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            <button type="button" className="pg-arrow prev" onClick={() => go(i - 1)} aria-label="התמונה הקודמת">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <span className="pg-count" aria-hidden="true">{i + 1} / {n}</span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="pg-thumbs">
          {images.map((img, k) => (
            <button
              key={img.url}
              type="button"
              className={k === i ? "on" : ""}
              aria-label={`תמונה ${k + 1}`}
              aria-current={k === i}
              onClick={() => setI(k)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

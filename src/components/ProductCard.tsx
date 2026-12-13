"use client";

import Link from "next/link";
import ProductPh from "./ProductPh";
import { discountPct, nis } from "@/lib/format";
import { HeartIcon } from "./icons";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/lib/toast-context";
import type { ProductCardData } from "@/lib/types";

export default function ProductCard({ product }: { product: ProductCardData }) {
  const { addItem } = useCart();
  const { show } = useToast();
  const off = discountPct(product.price, product.wasPrice);

  const quickAdd = () => {
    const size = product.sizes.find((s) => !product.outOfStockSizes.includes(s)) ?? product.sizes[0] ?? "מידה אחת";
    // add the colour shown in the card picture
    const color = product.images[0]?.color ?? product.colors[0] ?? "#F4EFE9";
    addItem(product.id, size, color, 1);
    show("נוסף לסל ✓");
  };

  return (
    <div className="p-card">
      <Link href={`/p/${product.id}`} tabIndex={-1} aria-hidden="true">
        <ProductPh
          decorative
          id={product.id}
          name={product.name}
          gradientIndex={product.gradientIndex}
          imageUrl={product.images[0]?.url}
          badge={product.badge}
          sale={!!product.wasPrice}
          isNew={product.badge === "חדש"}
        />
      </Link>
      <button className="heart" aria-label={`שמירה למועדפים: ${product.name}`} type="button">
        <HeartIcon />
      </button>
      <div className="p-b">
        <span className="s">{product.subtitle}</span>
        <Link className="n" href={`/p/${product.id}`}>
          {product.name}
        </Link>
        {product.ratingCount ? (
          <div className="stars" role="img" aria-label={`דירוג ${product.rating} מתוך 5, ${product.ratingCount} חוות דעת`}>
            <span aria-hidden="true" style={{ margin: 0, color: "inherit" }}>{"★".repeat(Math.round(product.rating))}</span>
            <span>
              {product.rating} ({product.ratingCount})
            </span>
          </div>
        ) : (
          <div className="stars">
            <span>מוצר חדש</span>
          </div>
        )}
        <div className="prow">
          <span className="now mono">{nis(product.price)}</span>
          {product.wasPrice ? (
            <>
              <span className="was mono">{nis(product.wasPrice)}</span>
              <span className="off">{off}%-</span>
            </>
          ) : null}
        </div>
        <button className="qa" onClick={quickAdd} type="button" aria-label={`הוספה מהירה לסל: ${product.name}`}>
          הוספה מהירה
        </button>
      </div>
    </div>
  );
}

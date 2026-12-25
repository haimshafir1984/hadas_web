import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetail from "@/components/ProductDetail";
import type { ProductCardData } from "@/lib/types";
import { getTexts } from "@/lib/site-texts";
import { isShapewear, shapewearLinksOn } from "@/lib/shapewear";
import { lines, parseReviews, parseTable } from "@/lib/text-parse";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await prisma.product.findUnique({ where: { id }, select: { name: true, description: true, isActive: true } });
  if (!p || !p.isActive) return {};
  return { title: p.name, description: p.description?.slice(0, 160) || undefined };
}

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, subcategory: true, images: { orderBy: { order: "asc" } } },
  });
  if (!product || !product.isActive) notFound();

  const relatedRaw = await prisma.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id }, isActive: true },
    include: { subcategory: true, images: { orderBy: { order: "asc" }, take: 1 } },
    take: 4,
  });

  const linkSel = {
    include: { subcategory: true, images: { orderBy: { order: "asc" as const }, take: 1 } },
  };
  const [partsRaw, setsRaw] = await Promise.all([
    prisma.productSetItem.findMany({ where: { setId: product.id, item: { isActive: true } }, orderBy: { order: "asc" }, include: { item: linkSel } }),
    prisma.productSetItem.findMany({ where: { itemId: product.id, set: { isActive: true } }, orderBy: { order: "asc" }, include: { set: linkSel } }),
  ]);

  const t = await getTexts();
  const toCard = (p: (typeof relatedRaw)[number]): ProductCardData => ({
    id: p.id,
    name: p.name,
    subtitle: p.subcategory?.name ?? null,
    price: p.price,
    wasPrice: p.wasPrice,
    rating: p.rating,
    ratingCount: p.ratingCount,
    badge: p.badge,
    gradientIndex: p.gradientIndex,
    images: p.images,
    sizes: p.sizes,
    outOfStockSizes: p.outOfStockSizes,
    colors: p.colors,
  });
  const linked = new Set([...partsRaw.map((x) => x.itemId), ...setsRaw.map((x) => x.setId)]);
  const related: ProductCardData[] = relatedRaw.filter((p) => !linked.has(p.id)).map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: p.subcategory?.name ?? null,
    price: p.price,
    wasPrice: p.wasPrice,
    rating: p.rating,
    ratingCount: p.ratingCount,
    badge: p.badge,
    gradientIndex: p.gradientIndex,
    images: p.images,
    sizes: p.sizes,
    outOfStockSizes: p.outOfStockSizes,
    colors: p.colors,
  }));

  return (
    <ProductDetail
      product={{
        id: product.id,
        name: product.name,
        categoryId: product.categoryId,
        categoryName: product.category.name,
        price: product.price,
        wasPrice: product.wasPrice,
        rating: product.rating,
        ratingCount: product.ratingCount,
        stock: product.stock,
        description: product.description,
        brand: product.brand,
        fabrics: product.fabrics,
        features: product.features,
        colors: product.colors,
        sizes: product.sizes,
        outOfStockSizes: product.outOfStockSizes,
        badge: product.badge,
        gradientIndex: product.gradientIndex,
        images: product.images,
        shapewearLinks: isShapewear(product.subcategory?.name) && shapewearLinksOn(t),
      }}
      related={related}
      parts={partsRaw.map((x) => toCard(x.item))}
      inSets={setsRaw.map((x) => toCard(x.set))}
      content={{
        perks: lines(t["pdp.perks"]),
        shipping: t["pdp.shipping"],
        reviews: parseReviews(t["pdp.reviews"]),
        braRows: parseTable(t["size.bra"], 5),
        clothingRows: parseTable(t["size.clothing"], 4),
      }}
    />
  );
}

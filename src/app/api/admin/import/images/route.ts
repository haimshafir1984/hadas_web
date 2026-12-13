import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PALETTE } from "@/lib/format";

// Body: { sku, images: { url, color: hex | null }[], replace?: boolean } — urls already uploaded via /api/admin/upload.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.sku || !Array.isArray(body.images) || !body.images.length) {
    return NextResponse.json({ error: "בקשה לא תקינה" }, { status: 400 });
  }
  const images = (body.images as { url: string; color?: string | null }[]).map((i) => ({
    url: String(i.url),
    color: i.color && PALETTE.includes(i.color) ? i.color : null,
  }));
  const product = await prisma.product.findUnique({ where: { sku: String(body.sku) }, select: { id: true, colors: true } });
  if (!product) return NextResponse.json({ error: "no-product" }, { status: 404 });

  const uploaded = [...new Set(images.map((i) => i.color))];
  if (body.replace) {
    // replace only the colours being uploaded now; other colours keep their pictures
    await prisma.productImage.deleteMany({
      where: {
        productId: product.id,
        OR: uploaded.map((color) => ({ color })),
      },
    });
  }
  const last = await prisma.productImage.aggregate({ where: { productId: product.id }, _max: { order: true } });
  const base = (last._max.order ?? -1) + 1;
  await prisma.productImage.createMany({
    data: images.map((img, i) => ({ ...img, order: base + i, productId: product.id })),
  });

  // a colour that has a picture must be selectable on the product page
  const added = uploaded.filter((c): c is string => !!c && !product.colors.includes(c));
  if (added.length) await prisma.product.update({ where: { id: product.id }, data: { colors: [...product.colors, ...added] } });

  return NextResponse.json({ ok: true, addedColors: added });
}

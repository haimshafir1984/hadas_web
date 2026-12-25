import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    return await handlePut(req, ctx);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return NextResponse.json({ error: "מק״ט זה כבר קיים במוצר אחר" }, { status: 409 });
    throw e;
  }
}


function setItems(body: { setItemIds?: unknown }, selfId?: string) {
  const ids = Array.isArray(body.setItemIds) ? (body.setItemIds as unknown[]).filter((x): x is string => typeof x === "string") : [];
  return [...new Set(ids)].filter((x) => x !== selfId).map((itemId, order) => ({ itemId, order }));
}

async function handlePut(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body?.name) return NextResponse.json({ error: "נא להזין שם מוצר" }, { status: 400 });

  await prisma.product.update({
    where: { id },
    data: {
      name: body.name,
      categoryId: body.categoryId,
      subcategoryId: body.subcategoryId || null,
      price: Number(body.price) || 0,
      wasPrice: body.wasPrice ? Number(body.wasPrice) : null,
      stock: Number.isFinite(Number(body.stock)) ? Number(body.stock) : 0,
      description: body.description || "",
      features: Array.isArray(body.features) ? body.features : [],
      colors: Array.isArray(body.colors) && body.colors.length ? body.colors : ["#F4EFE9"],
      sizes: Array.isArray(body.sizes) && body.sizes.length ? body.sizes : ["מידה אחת"],
      outOfStockSizes: Array.isArray(body.outOfStockSizes) ? body.outOfStockSizes : [],
      badge: body.badge || null,
      sku: body.sku ? String(body.sku).trim() : null,
      brand: body.brand ? String(body.brand).trim() : null,
      fabrics: Array.isArray(body.fabrics) ? body.fabrics : [],
      sizeSystem: body.sizeSystem ? String(body.sizeSystem) : null,
      attributes: Array.isArray(body.attributes) ? body.attributes : [],
      isActive: body.isActive !== false,
      gradientIndex: Number.isFinite(Number(body.gradientIndex)) ? Number(body.gradientIndex) : 0,
      extraCategories: {
        set: (Array.isArray(body.extraCategoryIds) ? (body.extraCategoryIds as string[]) : [])
          .filter((cid) => cid !== body.categoryId)
          .map((cid) => ({ id: cid })),
      },
    },
  });

  if (Array.isArray(body.setItemIds)) {
    await prisma.productSetItem.deleteMany({ where: { setId: id } });
    const items = setItems(body, id);
    if (items.length) await prisma.productSetItem.createMany({ data: items.map((i) => ({ ...i, setId: id })) });
  }

  if (Array.isArray(body.imageUrls)) {
    await prisma.productImage.deleteMany({ where: { productId: id } });
    if (body.imageUrls.length) {
      await prisma.productImage.createMany({
        data: body.imageUrls.map((url: string, order: number) => ({ url, order, productId: id, color: body.imageColors?.[url] || null })),
      });
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

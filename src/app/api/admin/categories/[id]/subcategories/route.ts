import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "נא להזין שם" }, { status: 400 });

  const parentId = body?.parentId ? String(body.parentId) : null;
  if (parentId) {
    const parent = await prisma.subcategory.findFirst({ where: { id: parentId, categoryId: id, parentId: null } });
    if (!parent) return NextResponse.json({ error: "תת-קטגוריית האב לא נמצאה" }, { status: 400 });
  }
  const count = await prisma.subcategory.count({ where: { categoryId: id, parentId } });
  const sub = await prisma.subcategory.create({ data: { name, order: count, categoryId: id, parentId } });

  return NextResponse.json({ id: sub.id });
}

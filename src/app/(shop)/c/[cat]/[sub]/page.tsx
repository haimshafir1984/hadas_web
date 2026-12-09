import CategoryView from "@/components/CategoryView";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({ params }: { params: Promise<{ cat: string; sub: string }> }): Promise<Metadata> {
  const { cat, sub } = await params;
  const s = await prisma.subcategory.findUnique({ where: { id: sub }, select: { name: true } });
  return { title: s?.name };
}

export const dynamic = "force-dynamic";

export default async function CategorySubPage({
  params,
  searchParams,
}: {
  params: Promise<{ cat: string; sub: string }>;
  searchParams: Promise<{ f?: string; sort?: string }>;
}) {
  const { cat, sub } = await params;
  return <CategoryView catId={cat} subId={sub} query={await searchParams} />;
}

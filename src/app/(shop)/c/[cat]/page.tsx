import CategoryView from "@/components/CategoryView";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const { cat } = await params;
  const c = await prisma.category.findUnique({ where: { id: cat }, select: { name: true } });
  return { title: c?.name ?? (cat === "sale" ? "מבצעים" : undefined) };
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ cat: string }>;
  searchParams: Promise<{ f?: string; sort?: string }>;
}) {
  const { cat } = await params;
  return <CategoryView catId={cat} query={await searchParams} />;
}

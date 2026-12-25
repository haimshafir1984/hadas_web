import Link from "next/link";
import { prisma } from "@/lib/prisma";
import AdminShell from "@/components/admin/AdminShell";
import ProductForm from "@/components/admin/ProductForm";
import type { NavCategory } from "@/lib/types";
import { flatSubs } from "@/lib/subtree";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, allProducts] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" }, include: { subcategories: { orderBy: { order: "asc" } } } }),
    prisma.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, sku: true } }),
  ]);
  const navCategories: NavCategory[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    subs: flatSubs(c.subcategories),
  }));

  return (
    <AdminShell active="/admin/products" title="מוצר חדש" actions={<Link className="mini" href="/admin/products">ביטול</Link>}>
      <ProductForm
        categories={navCategories}
        allProducts={allProducts}
        initial={{
          sku: "",
          attributes: [],
          brand: "",
          fabrics: [],
          sizeSystem: "",
          isActive: true,
          name: "",
          categoryId: navCategories[0]?.id ?? "",
          subcategoryId: "",
          badge: "",
          price: 0,
          wasPrice: null,
          stock: 10,
          description: "",
          features: [],
          colors: ["#F4EFE9"],
          sizes: ["XS", "S", "M", "L", "XL", "XXL"],
          outOfStockSizes: [],
          gradientIndex: 0,
          imageUrls: [],
          imageColors: {},
          extraCategoryIds: [],
          setItemIds: [],
        }}
      />
    </AdminShell>
  );
}

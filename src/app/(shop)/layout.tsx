import { prisma } from "@/lib/prisma";
import SiteChrome from "@/components/SiteChrome";
import SiteFooter from "@/components/SiteFooter";
import A11yMenu from "@/components/A11yMenu";
import { getTexts } from "@/lib/site-texts";
import type { NavCategory } from "@/lib/types";
import { subTree } from "@/lib/subtree";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings, texts] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: "asc" },
      include: { subcategories: { orderBy: { order: "asc" } } },
    }),
    prisma.storeSettings.findUnique({ where: { id: "singleton" } }),
    getTexts(),
  ]);

  const navCategories: NavCategory[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    subs: subTree(c.subcategories).map((s) => ({ id: s.id, name: s.name, children: s.children.map((x) => ({ id: x.id, name: x.name })) })),
  }));

  return (
    <>
      <a className="skip-link" href="#main">
        דלגו לתוכן הראשי
      </a>
      <SiteChrome categories={navCategories} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter
        categories={navCategories}
        storeName={settings?.storeName ?? "פרפר סגול"}
        address={settings?.address ?? "רח׳ הרצל 12, פתח תקווה"}
        phone={settings?.phone ?? "03-9000000"}
        aboutText={texts["footer.about"]}
        whatsapp={texts["site.whatsapp"].replace(/\D/g, "")}
      />
      <A11yMenu />
    </>
  );
}

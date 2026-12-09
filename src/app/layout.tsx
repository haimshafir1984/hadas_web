import type { Metadata } from "next";
// self-hosted: the build must not depend on fetching from Google Fonts
import "@fontsource-variable/assistant";
import "./globals.css";
import { getTexts } from "@/lib/site-texts";
import { CartProvider } from "@/lib/cart-context";
import { ToastProvider } from "@/lib/toast-context";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const t = await getTexts();
    return { title: { default: t["seo.title"], template: "%s · פרפר סגול" }, description: t["seo.description"] };
  } catch {
    return { title: "פרפר סגול · חנות" };
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <ToastProvider>
          <CartProvider>{children}</CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

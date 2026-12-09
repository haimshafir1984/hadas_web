import type { Metadata } from "next";

export const metadata: Metadata = { title: "פרטים אישיים וכתובת" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

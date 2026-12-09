import { Suspense } from "react";
import DoneContent from "./DoneContent";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "ההזמנה התקבלה" };

export default function DonePage() {
  return (
    <Suspense fallback={null}>
      <DoneContent />
    </Suspense>
  );
}

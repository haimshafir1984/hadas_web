import { prisma } from "@/lib/prisma";
import AdminShell from "@/components/admin/AdminShell";
import SettingsForm from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "singleton" } });

  return (
    <AdminShell active="/admin/settings" title="הגדרות חנות">
      <SettingsForm
        initial={{
          storeName: settings?.storeName ?? "פרפר סגול",
          phone: settings?.phone ?? "",
          address: settings?.address ?? "",
          shippingCost: settings?.shippingCost ?? 29,
          freeShippingOver: settings?.freeShippingOver ?? 250,
        }}
      />
      <div className="panel">
        <h3>משתמשי ניהול</h3>
        <p style={{ color: "var(--ink-2)", margin: "0 0 10px", fontSize: 14 }}>
          יש משתמש ניהול אחד: <b>admin</b>. את הסיסמה משנים בהגדרות השרת (משתנה <code>ADMIN_PASSWORD</code>) ופורסים מחדש.
        </p>
      </div>
    </AdminShell>
  );
}

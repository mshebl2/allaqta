import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "لوحة التحكم | اللقطة AL-LAQTA",
};

export default async function AdminPage() {
  const user = await getAdminSession();
  if (!user) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient user={user} />;
}

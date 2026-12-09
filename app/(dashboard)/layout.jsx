import { pageUser } from "@/lib/guard";
import { DashboardShell } from "./_components/DashboardShell";

export default async function DashboardLayout({ children }) {
  const user = await pageUser();

  return (
    <DashboardShell name={user.name ?? user.email} image={user.image} role={user.role}>
      {children}
    </DashboardShell>
  );
}

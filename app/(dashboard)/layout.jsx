import { redirect } from "next/navigation";
import { Prisma } from "@/lib/db";
import { ServerSession } from "@/utils/ServerSession";
import { DashboardShell } from "./_components/DashboardShell";

export default async function DashboardLayout({ children }) {
  const { email, name, image } = await ServerSession();

  if (!email) {
    redirect("/auth/sign-in");
  }

  const user = await Prisma.user.findUnique({ where: { email } });

  if (!user) {
    redirect("/auth/sign-in");
  }

  return (
    <DashboardShell name={user.name ?? name} image={image} role={user.role}>
      {children}
    </DashboardShell>
  );
}

import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { redirect } from "next/navigation";
import { ApiForm } from "@/components/ApiForm";
import { getCurrentUser } from "@/lib/guard";
import { AuthCard } from "../_components/AuthCard";

export const metadata = { title: "Privacy notice" };

// For people who did not register through the sign-up form: Google or added by an administrator
export default async function ConsentPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (user.consentAt) redirect("/dashboard");

  return (
    <AuthCard title="Before you start">
      <Text display="block">
        Please read the <Link href="/privacy">privacy notice</Link> and confirm that you accept it.
      </Text>
      <ApiForm
        url="/api/account/consent"
        submitLabel="Continue"
        success="Thank you"
        redirect="/dashboard"
        fields={[{ name: "consent", label: "I accept the privacy notice", type: "checkbox" }]}
      />
    </AuthCard>
  );
}

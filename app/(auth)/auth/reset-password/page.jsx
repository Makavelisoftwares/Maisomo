import { ApiForm } from "@/components/ApiForm";
import { AuthCard } from "../../_components/AuthCard";

export const metadata = { title: "Set a new password", referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }) {
  const { token = "" } = await searchParams;

  return (
    <AuthCard title="Set a new password" footerText="Link expired?" footerHref="/auth/forgot-password" footerLabel="Ask for a new one">
      <ApiForm
        url="/api/auth/reset-password"
        extra={{ token }}
        submitLabel="Save password"
        success="Password saved. Please sign in."
        redirect="/auth/sign-in"
        fields={[
          { name: "password", label: "New password", type: "password", autoComplete: "new-password", description: "At least 8 characters" },
        ]}
      />
    </AuthCard>
  );
}

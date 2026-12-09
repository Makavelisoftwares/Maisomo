import { ApiForm } from "@/components/ApiForm";
import { AuthCard } from "../../_components/AuthCard";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Reset your password"
      description="We will email you a link that works for one hour."
      footerText="Remembered it?"
      footerHref="/auth/sign-in"
      footerLabel="Sign in"
    >
      <ApiForm
        url="/api/auth/forgot-password"
        submitLabel="Send link"
        success="If that account exists, a link is on its way."
        resetOnSuccess
        fields={[{ name: "email", label: "Email address", type: "email", autoComplete: "email" }]}
      />
    </AuthCard>
  );
}

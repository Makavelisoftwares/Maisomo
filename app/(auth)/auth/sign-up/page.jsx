import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { ApiForm } from "@/components/ApiForm";
import { hasGoogle } from "@/utils/AuthOptions";
import { AuthCard } from "../../_components/AuthCard";
import { GoogleButton } from "../../_components/GoogleButton";

export const metadata = { title: "Create an account" };
export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return (
    <AuthCard title="Create an account" footerText="Already registered?" footerHref="/auth/sign-in" footerLabel="Sign in">
      {hasGoogle && <GoogleButton />}
      <Text type="supporting" display="block">
        Please read the <Link href="/privacy" type="supporting">privacy notice</Link> before you register.
      </Text>
      <ApiForm
        url="/api/auth/sign-up"
        submitLabel="Create account"
        success="Account created. Please sign in."
        redirect="/auth/sign-in"
        fields={[
          { name: "firstname", label: "First name", autoComplete: "given-name" },
          { name: "lastname", label: "Last name", autoComplete: "family-name" },
          { name: "email", label: "Email address", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password", description: "At least 8 characters" },
          { name: "country", label: "Country", optional: true, autoComplete: "country-name" },
          { name: "organisation", label: "Organisation", optional: true, autoComplete: "organization" },
          { name: "consent", label: "I accept the privacy notice", type: "checkbox" },
        ]}
      />
    </AuthCard>
  );
}

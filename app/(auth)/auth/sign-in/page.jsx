import { Banner } from "@astryxdesign/core/Banner";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/guard";
import { hasGoogle } from "@/utils/AuthOptions";
import { AuthCard } from "../../_components/AuthCard";
import { GoogleButton } from "../../_components/GoogleButton";
import { SignInForm } from "../../_components/SigninForm";

export const metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <AuthCard title="Sign in" description="Continue your learning." footerText="New here?" footerHref="/auth/sign-up" footerLabel="Create an account">
      {error && (
        <Banner
          status="error"
          title="Sign in did not work"
          description={
            error === "OAuthAccountNotLinked"
              ? "This email already has a password. Sign in with it instead."
              : "Check your details, or contact an administrator if your account was closed."
          }
        />
      )}
      {hasGoogle && <GoogleButton />}
      <SignInForm />
    </AuthCard>
  );
}

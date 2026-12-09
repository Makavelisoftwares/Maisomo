"use client";

import { Button } from "@astryxdesign/core/Button";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { Link } from "@astryxdesign/core/Link";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignInForm() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    // redirect: false, so a wrong password can be reported here
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.error) {
      setBusy(false);
      toast({ body: result.error, type: "error" });
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate>
      <VStack gap={4}>
        <FormLayout>
          <TextInput label="Email address" type="email" htmlName="email" autoComplete="email" value={email} onChange={setEmail} isDisabled={busy} />
          <TextInput label="Password" type="password" htmlName="password" autoComplete="current-password" value={password} onChange={setPassword} isDisabled={busy} />
        </FormLayout>
        <Link href="/auth/forgot-password" type="supporting">
          Forgot your password?
        </Link>
        <Button label="Sign in" type="submit" variant="primary" isLoading={busy} />
      </VStack>
    </form>
  );
}

"use client";

import { Button } from "@astryxdesign/core/Button";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { useFormik } from "formik";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { SignInValidator } from "@/validator/ValidatorScheme";
import { AuthCard } from "./AuthCard";

export const SignInForm = ({ title, description }) => {
  const { push, refresh } = useRouter();
  const toast = useToast();

  const { values, errors, touched, setFieldValue, handleSubmit, isSubmitting } = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: SignInValidator,
    onSubmit: async (items) => {
      try {
        // redirect: false, so a wrong password can be reported here
        const auth = await signIn("credentials", {
          email: items.email,
          password: items.password,
          redirect: false,
        });

        if (auth?.error) {
          toast({ body: auth.error, type: "error" });
          return;
        }

        push("/");
        refresh();
      } catch (error) {
        console.log(error);
        toast({ body: "Sign in failed. Please try again.", type: "error" });
      }
    },
  });

  const status = (field) =>
    touched[field] && errors[field] ? { type: "error", message: errors[field] } : undefined;

  return (
    <AuthCard
      title={title}
      description={description}
      footerText="No account?"
      footerHref="/auth/sign-up"
      footerLabel="Sign up"
    >
      <form onSubmit={handleSubmit} noValidate>
        <VStack gap={4}>
          <FormLayout>
            <TextInput
              label="Email address"
              type="email"
              htmlName="email"
              autoComplete="email"
              value={values.email}
              onChange={(value) => setFieldValue("email", value)}
              isDisabled={isSubmitting}
              status={status("email")}
            />
            <TextInput
              label="Password"
              type="password"
              htmlName="password"
              autoComplete="current-password"
              value={values.password}
              onChange={(value) => setFieldValue("password", value)}
              isDisabled={isSubmitting}
              status={status("password")}
            />
          </FormLayout>
          <Button label="Continue" type="submit" variant="primary" isLoading={isSubmitting} />
        </VStack>
      </form>
    </AuthCard>
  );
};

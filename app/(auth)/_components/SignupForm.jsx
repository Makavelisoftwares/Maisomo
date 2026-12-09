"use client";

import { Button } from "@astryxdesign/core/Button";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { SignUp } from "@/validator/ValidatorScheme";
import { AuthCard } from "./AuthCard";

export const SignUpForm = ({ title, description }) => {
  const { push } = useRouter();
  const toast = useToast();

  const { values, errors, touched, setFieldValue, handleSubmit, isSubmitting } = useFormik({
    initialValues: { email: "", password: "", firstname: "", lastname: "" },
    validationSchema: SignUp,
    onSubmit: async (items) => {
      try {
        await axios.post("/api/sign-up", items);
        toast({ body: "Account created. Redirecting to sign in." });
        push("/auth/sign-in");
      } catch (error) {
        console.log(error);
        toast({ body: error.response?.data ?? "Could not create the account", type: "error" });
      }
    },
  });

  const field = (name) => ({
    htmlName: name,
    value: values[name],
    onChange: (value) => setFieldValue(name, value),
    isDisabled: isSubmitting,
    status:
      touched[name] && errors[name] ? { type: "error", message: errors[name] } : undefined,
  });

  return (
    <AuthCard
      title={title}
      description={description}
      footerText="Already have an account?"
      footerHref="/auth/sign-in"
      footerLabel="Sign in"
    >
      <form onSubmit={handleSubmit} noValidate>
        <VStack gap={4}>
          <FormLayout>
            <TextInput label="First name" autoComplete="given-name" {...field("firstname")} />
            <TextInput label="Last name" autoComplete="family-name" {...field("lastname")} />
            <TextInput label="Email address" type="email" autoComplete="email" {...field("email")} />
            <TextInput label="Password" type="password" autoComplete="new-password" {...field("password")} />
          </FormLayout>
          <Button label="Continue" type="submit" variant="primary" isLoading={isSubmitting} />
        </VStack>
      </form>
    </AuthCard>
  );
};

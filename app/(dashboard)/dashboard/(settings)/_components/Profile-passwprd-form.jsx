"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@astryxdesign/core/Button";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

const formSchema = z.object({
  currentpassword: z.string().min(4, {
    message: " incorrect password",
  }),
  newpassword: z.string().min(8, {
    message: "new password must be at least 8 characters.",
  }),
});

export const ProfilePasswordForm = () => {
  const toast = useToast();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { currentpassword: "", newpassword: "" },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(data) {
    try {
      const response = await axios.put("/api/new-password", data);
      toast({ body: response.data });
      form.reset();
    } catch (error) {
      console.log(error);
      toast({ body: error.response?.data || "Could not update the password", type: "error" });
    }
  }

  const input = (name, label, autoComplete) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <TextInput
          label={label}
          type="password"
          autoComplete={autoComplete}
          value={field.value}
          onChange={field.onChange}
          isDisabled={isSubmitting}
          status={fieldState.error ? { type: "error", message: fieldState.error.message } : undefined}
        />
      )}
    />
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <VStack gap={4}>
        <FormLayout>
          {input("currentpassword", "Current password", "current-password")}
          {input("newpassword", "New password", "new-password")}
        </FormLayout>
        <Button label="Update password" type="submit" variant="primary" isLoading={isSubmitting} />
      </VStack>
    </form>
  );
};

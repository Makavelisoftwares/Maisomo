"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@astryxdesign/core/Button";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

const formSchema = z.object({
  fullnames: z.string().min(2, {
    message: "fullname must be at least 2 characters.",
  }),
  useremail: z.string().email(),
});

export const ProfileNamesForm = ({ name, email }) => {
  const router = useRouter();
  const toast = useToast();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { fullnames: name, useremail: email },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(data) {
    try {
      const response = await axios.put("/api/profile-update", data);
      toast({ body: response.data });
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not update your profile", type: "error" });
    }
  }

  const input = (name, props) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <TextInput
          {...props}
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
          {input("fullnames", { label: "Full name", description: "Your public display name." })}
          {input("useremail", { label: "Email", type: "email", description: "Your public display email." })}
        </FormLayout>
        <Button label="Save changes" type="submit" variant="primary" isLoading={isSubmitting} />
      </VStack>
    </form>
  );
};

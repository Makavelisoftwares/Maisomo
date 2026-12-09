"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Selector } from "@astryxdesign/core/Selector";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

const FormSchema = z.object({
  role: z.string({
    error: "Please select a role to display.",
  }),
});

export const SelectRole = () => {
  const router = useRouter();
  const toast = useToast();

  const form = useForm({ resolver: zodResolver(FormSchema) });
  const { isSubmitting } = form.formState;

  async function onSubmit(data) {
    try {
      const response = await axios.put("/api/role", { role: data.role });
      toast({ body: response.data });
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not assign the role", type: "error" });
    }
  }

  return (
    <Card width="100%" maxWidth={420} padding={6}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <VStack gap={4}>
          <Heading level={1}>Choose your role</Heading>
          <Controller
            control={form.control}
            name="role"
            render={({ field, fieldState }) => (
              <Selector
                label="Role"
                placeholder="Select a role"
                description="Instructors create courses. Students enrol in them."
                options={[
                  { value: "INSTRUCTOR", label: "Instructor" },
                  { value: "STUDENT", label: "Student" },
                ]}
                value={field.value}
                onChange={field.onChange}
                isDisabled={isSubmitting}
                status={
                  fieldState.error ? { type: "error", message: fieldState.error.message } : undefined
                }
              />
            )}
          />
          <Button label="Continue" type="submit" variant="primary" isLoading={isSubmitting} />
        </VStack>
      </form>
    </Card>
  );
};

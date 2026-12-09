"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@astryxdesign/core/Button";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { HStack } from "@astryxdesign/core/HStack";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { EditorField } from "@/components/EditorField";
import useFetch from "@/utils/useFetch";

const FormSchema = z.object({
  title: z
    .string({ error: "Enter a course title" })
    .min(4, { message: "Title should be atleast 4 characters" }),

  category: z.string({ error: "Select course category" }),

  description: z
    .string({ error: "Enter a course description" })
    .min(120, { message: "Description should be atleast 120 characters" }),
});

const status = (error) => (error ? { type: "error", message: error.message } : undefined);

export const CourseForm = () => {
  const { data: categories } = useFetch("/api/category");
  const router = useRouter();
  const toast = useToast();

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: { title: "" },
  });
  const { isSubmitting, errors } = form.formState;

  async function onSubmit(data) {
    try {
      const response = await axios.post("/api/course", data);
      toast({ body: `${response.data.title} successfully created` });
      router.push(`/dashboard/new/${response.data.id}`);
    } catch (error) {
      console.log(error);
      toast({ body: "Could not create the course", type: "error" });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <VStack gap={4} maxWidth={720}>
        <FormLayout>
          <Controller
            control={form.control}
            name="title"
            render={({ field }) => (
              <TextInput
                label="Course title"
                value={field.value ?? ""}
                onChange={field.onChange}
                isDisabled={isSubmitting}
                status={status(errors.title)}
              />
            )}
          />
          <Controller
            control={form.control}
            name="category"
            render={({ field }) => (
              <Selector
                label="Category"
                placeholder="Select a category"
                emptyText="No categories have been added yet"
                options={categories.map((c) => ({ value: c.id, label: c.name ?? "Unnamed" }))}
                value={field.value}
                onChange={field.onChange}
                isDisabled={isSubmitting}
                status={status(errors.category)}
              />
            )}
          />
          <Controller
            control={form.control}
            name="description"
            render={({ field }) => (
              <EditorField
                label="Course description"
                value={field.value}
                onChange={field.onChange}
                error={errors.description?.message}
              />
            )}
          />
        </FormLayout>
        <HStack>
          <Button label="Create course" type="submit" variant="primary" isLoading={isSubmitting} />
        </HStack>
      </VStack>
    </form>
  );
};

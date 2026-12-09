"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { HStack } from "@astryxdesign/core/HStack";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { useModal } from "@/hooks/use-store";
import { UploadDropzone } from "@/lib/uploadthing";
import { EditorField } from "../EditorField";

const formSchema = z.object({
  title: z.string().min(4, {
    message: "Chapter title must be at least 4 characters.",
  }),
  content: z.string().min(120, {
    message: "Chapter content must be at least 120 characters.",
  }),
});

export const UnitModal = () => {
  const { type, isOpen, onClose } = useModal();
  const [Video, setVideo] = useState("");
  const param = usePathname().split("/")[3];
  const router = useRouter();
  const toast = useToast();

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", content: "" },
  });
  const { isSubmitting, errors } = form.formState;

  async function onSubmit(data) {
    try {
      const response = await axios.post("/api/chapter", {
        Video,
        param,
        title: data.title,
        content: data.content,
      });

      toast({ body: response.data });
      form.reset();
      setVideo("");
      onClose();
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not save the chapter", type: "error" });
    }
  }

  // Closed dialogs keep their children mounted, which would load the editor on every page
  if (!(isOpen && type === "unitmodal")) return null;

  return (
    <Dialog
      isOpen
      onOpenChange={(open) => !open && onClose()}
      purpose="form"
      width={720}
      maxHeight="85dvh"
    >
      <Layout
        header={
          <DialogHeader
            title="New chapter"
            subtitle="Create your chapters before publishing the course."
            onOpenChange={onClose}
          />
        }
        content={
          <LayoutContent>
            <FormLayout>
              <Controller
                control={form.control}
                name="title"
                render={({ field }) => (
                  <TextInput
                    label="Title"
                    placeholder="Chapter title"
                    value={field.value}
                    onChange={field.onChange}
                    isDisabled={isSubmitting}
                    status={errors.title ? { type: "error", message: errors.title.message } : undefined}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="content"
                render={({ field }) => (
                  <EditorField
                    label="Chapter content"
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.content?.message}
                  />
                )}
              />
              {Video ? (
                <Banner
                  status="success"
                  title="Video uploaded"
                  description={
                    <Link href={Video} isExternalLink>
                      View video
                    </Link>
                  }
                  endContent={<Button label="Remove" size="sm" variant="ghost" onClick={() => setVideo("")} />}
                />
              ) : (
                <VStack gap={1}>
                  <UploadDropzone
                    endpoint="chapterVideo"
                    onClientUploadComplete={(res) => setVideo(res[0].url)}
                    onUploadError={(error) => {
                      console.log(error);
                      toast({ body: "Video upload failed", type: "error" });
                    }}
                  />
                </VStack>
              )}
            </FormLayout>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider padding={4}>
            <HStack gap={2} hAlign="end">
              <Button label="Cancel" variant="ghost" onClick={onClose} />
              <Button
                label="Save chapter"
                variant="primary"
                isLoading={isSubmitting}
                onClick={form.handleSubmit(onSubmit)}
              />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
};

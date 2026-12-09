"use client";

import { useToast } from "@astryxdesign/core/Toast";
import { useRouter } from "next/navigation";
import { call, errorMessage } from "@/lib/client";
import { UploadButton } from "@/lib/uploadthing";

const fileData = (file) => ({
  name: file.name,
  url: file.ufsUrl,
  key: file.key,
  mimeType: file.type,
  size: file.size,
});

// Uploads files and saves them through the API. With `field`, the first file's
// URL is sent as that field; without it, each file is sent as a record.
export function UploadField({ endpoint, url, method = "post", field, extra, success = "Uploaded" }) {
  const router = useRouter();
  const toast = useToast();

  const save = async (files) => {
    try {
      if (field) await call(method, url, { ...extra, [field]: files[0].ufsUrl });
      else for (const file of files) await call(method, url, fileData(file));
      toast({ body: success });
      router.refresh();
    } catch (error) {
      toast({ body: errorMessage(error), type: "error" });
    }
  };

  return (
    <UploadButton
      endpoint={endpoint}
      onClientUploadComplete={save}
      onUploadError={(error) => toast({ body: `Upload failed: ${error.message}`, type: "error" })}
    />
  );
}

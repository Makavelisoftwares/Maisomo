"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Button } from "@astryxdesign/core/Button";
import { useToast } from "@astryxdesign/core/Toast";
import axios from "axios";
import { Trash } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export const ChapterDelete = ({ id }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setisSubmitting] = useState(false);
  const coursepath = usePathname().split("/")[3];
  const router = useRouter();
  const toast = useToast();

  const handleDelete = async () => {
    try {
      setisSubmitting(true);
      const response = await axios.delete(`/api/chapter/${id}`);
      toast({ body: response.data });
      router.push(`/dashboard/new/${coursepath}`);
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not delete the chapter", type: "error" });
    } finally {
      setisSubmitting(false);
    }
  };

  return (
    <>
      <Button
        label="Delete chapter"
        variant="destructive"
        icon={<Trash size={16} />}
        onClick={() => setIsOpen(true)}
      />
      <AlertDialog
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="Delete chapter?"
        description="This chapter will be permanently deleted."
        actionLabel="Delete chapter"
        isActionLoading={isSubmitting}
        onAction={handleDelete}
      />
    </>
  );
};

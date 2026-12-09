"use client";

import { Button } from "@astryxdesign/core/Button";
import { useToast } from "@astryxdesign/core/Toast";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useConfettiStore } from "@/hooks/use-confetti-store";

export const PublishButton = ({ courseId, isPublished }) => {
  const confetti = useConfettiStore();
  const router = useRouter();
  const toast = useToast();

  const togglePublished = async () => {
    try {
      const response = await axios.put("/api/course", { courseId });
      toast({ body: response.data.message });
      // `publishment` is the state before the toggle
      if (!response.data.publishment) confetti.onOpen();
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not update the course", type: "error" });
    }
  };

  return (
    <Button
      label={isPublished ? "Unpublish course" : "Publish course"}
      variant={isPublished ? "secondary" : "primary"}
      clickAction={togglePublished}
    />
  );
};

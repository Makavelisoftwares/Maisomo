"use client";

import { Button } from "@astryxdesign/core/Button";
import { PlusCircle } from "lucide-react";
import { useModal } from "@/hooks/use-store";

export const UnitButton = () => {
  const { onOpen } = useModal();

  return (
    <Button label="Add chapter" icon={<PlusCircle size={16} />} onClick={() => onOpen("unitmodal")} />
  );
};

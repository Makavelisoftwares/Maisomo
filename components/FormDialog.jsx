"use client";

import { Button } from "@astryxdesign/core/Button";
import { useState } from "react";
import { ApiForm } from "./ApiForm";
import { Modal } from "./Modal";

// A button that opens an ApiForm in a dialog
export function FormDialog({ label, title, variant, size, icon, isIconOnly, ...form }) {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button
        label={label}
        variant={variant}
        size={size}
        icon={icon}
        isIconOnly={isIconOnly}
        onClick={() => setOpen(true)}
      />
      {isOpen && (
        <Modal title={title ?? label} onClose={close}>
          <ApiForm {...form} onDone={close} onCancel={close} />
        </Modal>
      )}
    </>
  );
}

"use client";

import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";

// Mounted only while open, so editors and forms start fresh
export function Modal({ title, onClose, width = 560, children }) {
  return (
    <Dialog isOpen onOpenChange={(open) => !open && onClose()} purpose="form" width={width} maxHeight="85dvh">
      <Layout
        header={<DialogHeader title={title} onOpenChange={onClose} />}
        content={<LayoutContent>{children}</LayoutContent>}
      />
    </Dialog>
  );
}

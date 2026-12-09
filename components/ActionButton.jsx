"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Button } from "@astryxdesign/core/Button";
import { useToast } from "@astryxdesign/core/Toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, errorMessage } from "@/lib/client";

// A button that calls the API, optionally after asking for confirmation
export function ActionButton({ url, method = "post", body, confirm, success, redirect, ...button }) {
  const router = useRouter();
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      await call(method, url, body);
      if (success) toast({ body: success });
      setAsking(false);
      if (redirect) router.push(redirect);
      router.refresh();
    } catch (error) {
      setAsking(false);
      toast({ body: errorMessage(error), type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button {...button} isLoading={busy} onClick={confirm ? () => setAsking(true) : run} />
      {confirm && (
        <AlertDialog
          isOpen={asking}
          onOpenChange={setAsking}
          title={confirm.title}
          description={confirm.description}
          actionLabel={button.label}
          isActionLoading={busy}
          onAction={run}
        />
      )}
    </>
  );
}

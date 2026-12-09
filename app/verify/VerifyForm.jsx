"use client";

import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function VerifyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const submit = (event) => {
    event.preventDefault();
    if (code.trim()) router.push(`/verify/${encodeURIComponent(code.trim().toUpperCase())}`);
  };

  return (
    <form onSubmit={submit}>
      <VStack gap={3}>
        <TextInput label="Certificate number" placeholder="F2AN-…" value={code} onChange={setCode} />
        <Button label="Check certificate" type="submit" variant="primary" />
      </VStack>
    </form>
  );
}

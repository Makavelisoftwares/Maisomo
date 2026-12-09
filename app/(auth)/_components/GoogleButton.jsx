"use client";

import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import Image from "next/image";
import { signIn } from "next-auth/react";

export function GoogleButton() {
  return (
    <>
      <Button
        label="Continue with Google"
        icon={<Image src="/google.svg" alt="" height={20} width={20} />}
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      />
      <Divider label="or" />
    </>
  );
}

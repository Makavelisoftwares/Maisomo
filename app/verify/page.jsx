import { Center } from "@astryxdesign/core/Center";
import { AuthCard } from "../(auth)/_components/AuthCard";
import { VerifyForm } from "./VerifyForm";

export const metadata = { title: "Verify a certificate" };

export default function VerifyPage() {
  return (
    <main>
      <Center minHeight="100dvh" padding={4}>
        <AuthCard title="Verify a certificate" description="Enter the number printed on the certificate.">
          <VerifyForm />
        </AuthCard>
      </Center>
    </main>
  );
}

import { Center } from "@astryxdesign/core/Center";

export default function AuthLayoutPage({ children }) {
  return (
    <main>
      <Center minHeight="100dvh" padding={4}>
        {children}
      </Center>
    </main>
  );
}

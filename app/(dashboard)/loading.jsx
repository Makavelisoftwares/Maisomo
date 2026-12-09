import { Center } from "@astryxdesign/core/Center";
import { Spinner } from "@astryxdesign/core/Spinner";

export default function Loading() {
  return (
    <Center minHeight="40vh">
      <Spinner size="lg" label="Loading" />
    </Center>
  );
}

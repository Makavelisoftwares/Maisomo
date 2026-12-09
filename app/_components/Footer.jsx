import { Center } from "@astryxdesign/core/Center";
import { Divider } from "@astryxdesign/core/Divider";
import { Text } from "@astryxdesign/core/Text";

export const Footer = () => (
  <footer>
    <Divider />
    <Center axis="horizontal" padding={4}>
      <Text type="supporting" color="secondary">
        MAiSOMO
      </Text>
    </Center>
  </footer>
);

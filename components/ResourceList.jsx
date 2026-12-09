import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

const size = (bytes) =>
  bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

// Audio and video are only downloaded when played, to save learners' data
const preview = (resource) => {
  if (resource.mimeType.startsWith("image/")) {
    return <img className="media" src={resource.url} alt={resource.name} loading="lazy" />;
  }
  if (resource.mimeType.startsWith("audio/")) {
    return <audio className="media" src={resource.url} controls preload="none" />;
  }
  if (resource.mimeType.startsWith("video/")) {
    return <video className="media" src={resource.url} controls preload="none" />;
  }
  return null;
};

export const ResourceList = ({ resources }) => (
  <VStack gap={2}>
    {resources.map((resource) => (
      <Card key={resource.id}>
        <VStack gap={2}>
          {preview(resource)}
          <HStack gap={2} hAlign="between" wrap="wrap">
            <Link href={resource.url} isExternalLink>
              {resource.name}
            </Link>
            <Text type="supporting" color="secondary">
              {size(resource.size)}
            </Text>
          </HStack>
        </VStack>
      </Card>
    ))}
  </VStack>
);

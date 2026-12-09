import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { excerpt } from "@/lib/text";

export const CourseCard = ({ course, lessonCount, percent, completed, actions }) => (
  <Card padding={0}>
    <AspectRatio ratio={16 / 9}>
      {/* Lazy loading helps learners on slow connections */}
      <img
        src={course.image || "/f2an-logo.png"}
        alt=""
        loading="lazy"
        style={{ width: "100%", height: "100%", objectFit: course.image ? "cover" : "contain" }}
      />
    </AspectRatio>
    <VStack gap={3} padding={4}>
      <VStack gap={1}>
        <Heading level={3} maxLines={2}>
          {course.title}
        </Heading>
        <Text type="supporting" color="secondary">
          {course.category?.name} · {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
        </Text>
      </VStack>
      <Text color="secondary" maxLines={3}>
        {excerpt(course.description)}
      </Text>
      {percent !== undefined && (
        <ProgressBar label={`Progress in ${course.title}`} isLabelHidden value={percent} hasValueLabel />
      )}
      <HStack gap={2} hAlign="between" vAlign="center">
        {completed ? <Badge variant="success" label="Completed" /> : <span />}
        <HStack gap={2}>{actions}</HStack>
      </HStack>
    </VStack>
  </Card>
);

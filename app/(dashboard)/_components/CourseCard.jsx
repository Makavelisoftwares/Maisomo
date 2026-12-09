import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import Image from "next/image";
import { EnrolButton } from "./EnrolButton";

export const CourseCard = ({ course, userId, isEnrolled }) => (
  <Card padding={0}>
    <AspectRatio ratio={16 / 9}>
      <Image src="/banner.png" alt="" fill sizes="(max-width: 700px) 100vw, 360px" style={{ objectFit: "cover" }} />
    </AspectRatio>
    <VStack gap={3} padding={4}>
      <VStack gap={1}>
        <Heading level={3} maxLines={1}>
          {course.title}
        </Heading>
        <Text type="supporting" color="secondary">
          {course.chapterCount} {course.chapterCount === 1 ? "chapter" : "chapters"} · Updated {course.updatedOn}
        </Text>
      </VStack>
      <HStack gap={2} vAlign="center">
        <Avatar name={course.instructorName} src={course.instructorImage || undefined} size="sm" tooltip={false} />
        <Text type="supporting">{course.instructorName}</Text>
      </HStack>
      <Text color="secondary" maxLines={3}>
        {course.summary}
      </Text>
      <HStack gap={2} hAlign="end">
        {isEnrolled && (
          <Button label="Open course" variant="primary" href={`/dashboard/enrolled/${course.id}`} />
        )}
        <EnrolButton userId={userId} courseId={course.id} isEnrolled={isEnrolled} />
      </HStack>
    </VStack>
  </Card>
);

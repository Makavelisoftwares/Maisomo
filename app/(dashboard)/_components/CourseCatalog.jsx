"use client";

import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { ToggleButton } from "@astryxdesign/core/ToggleButton";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";
import { CourseCard } from "./CourseCard";

export const CourseCatalog = ({ courses, categories, userId, enrolledIds }) => {
  const [categoryId, setCategoryId] = useState(null);
  const visible = categoryId ? courses.filter((c) => c.categoryId === categoryId) : courses;

  return (
    <VStack gap={4}>
      <HStack gap={2} wrap="wrap">
        <ToggleButton label="All" isPressed={!categoryId} onPressedChange={() => setCategoryId(null)} />
        {categories.map((category) => (
          <ToggleButton
            key={category.id}
            label={category.name ?? "Unnamed"}
            isPressed={categoryId === category.id}
            onPressedChange={(pressed) => setCategoryId(pressed ? category.id : null)}
          />
        ))}
      </HStack>

      {visible.length === 0 ? (
        <EmptyState title="No courses yet" description="Published courses will appear here." />
      ) : (
        <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
          {visible.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              userId={userId}
              isEnrolled={enrolledIds.includes(course.id)}
            />
          ))}
        </Grid>
      )}
    </VStack>
  );
};

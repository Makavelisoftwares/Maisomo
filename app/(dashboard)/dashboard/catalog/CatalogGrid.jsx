"use client";

import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ToggleButton } from "@astryxdesign/core/ToggleButton";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";

export function CatalogGrid({ items, categories }) {
  const [categoryId, setCategoryId] = useState(null);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = items.filter(
    (item) => (!categoryId || item.categoryId === categoryId) && item.title.toLowerCase().includes(needle)
  );

  return (
    <VStack gap={4}>
      <TextInput label="Search courses" isLabelHidden placeholder="Search courses" type="search" width={320} value={query} onChange={setQuery} />
      <HStack gap={2} wrap="wrap">
        <ToggleButton label="All" isPressed={!categoryId} onPressedChange={() => setCategoryId(null)} />
        {categories.map((category) => (
          <ToggleButton
            key={category.id}
            label={category.name}
            isPressed={categoryId === category.id}
            onPressedChange={(pressed) => setCategoryId(pressed ? category.id : null)}
          />
        ))}
      </HStack>
      {visible.length === 0 ? (
        <EmptyState title="No courses found" description="Published courses appear here." />
      ) : (
        <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
          {visible.map((item) => (
            <div key={item.id}>{item.card}</div>
          ))}
        </Grid>
      )}
    </VStack>
  );
}

"use client";

import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Pagination } from "@astryxdesign/core/Pagination";
import { Table } from "@astryxdesign/core/Table";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";

const PAGE_SIZE = 20;

// Cell values may be text or elements built by a server page. Search looks at the text ones.
export function DataTable({ columns, rows, emptyTitle = "Nothing here yet" }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const needle = query.trim().toLowerCase();
  const matching = needle
    ? rows.filter((row) =>
        columns.some(
          (c) => ["string", "number"].includes(typeof row[c.key]) && String(row[c.key]).toLowerCase().includes(needle)
        )
      )
    : rows;
  const pages = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const current = Math.min(page, pages);

  return (
    <VStack gap={3}>
      <TextInput
        label="Search this table"
        isLabelHidden
        placeholder="Search"
        type="search"
        width={320}
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />
      <Table
        data={matching.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)}
        columns={columns.map((c) => ({ ...c, renderCell: (row) => row[c.key] }))}
        idKey="id"
        hasHover
        emptyState={<EmptyState title={emptyTitle} isCompact />}
      />
      {pages > 1 && (
        <HStack hAlign="end">
          <Pagination page={current} totalPages={pages} onChange={setPage} />
        </HStack>
      )}
    </VStack>
  );
}

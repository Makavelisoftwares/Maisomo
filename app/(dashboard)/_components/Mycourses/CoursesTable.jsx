"use client";

import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { MoreMenu } from "@astryxdesign/core/MoreMenu";
import { Pagination } from "@astryxdesign/core/Pagination";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table, useTableSortable, useTableSortableState } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";

const PAGE_SIZE = 10;

export const CoursesTable = ({ courses }) => {
  const router = useRouter();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const matching = courses.filter((course) =>
    course.title.toLowerCase().includes(query.toLowerCase())
  );
  const { sortedData, sortConfig } = useTableSortableState({ data: matching });
  const sortPlugin = useTableSortable(sortConfig);

  const pageCount = Math.max(1, Math.ceil(sortedData.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = sortedData.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const deleteCourse = async () => {
    try {
      setIsDeleting(true);
      // This route deletes the course on PUT
      const response = await axios.put(`/api/course/${pendingDelete.id}`, { id: pendingDelete.id });
      toast({ body: response.data });
      setPendingDelete(null);
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not delete the course", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: "title",
      header: "Title",
      sortable: true,
      renderCell: (course) => <Link href={`/dashboard/new/${course.id}`}>{course.title}</Link>,
    },
    { key: "category", header: "Category", sortable: true },
    {
      key: "status",
      header: "Status",
      sortable: true,
      renderCell: (course) => (
        <HStack gap={2} vAlign="center">
          <StatusDot variant={course.status === "Published" ? "success" : "neutral"} label={course.status} />
          <Text>{course.status}</Text>
        </HStack>
      ),
    },
    { key: "updatedOn", header: "Updated", sortable: true },
    {
      key: "actions",
      header: "",
      align: "end",
      renderCell: (course) => (
        <MoreMenu
          label={`Actions for ${course.title}`}
          items={[
            { label: "Edit course", href: `/dashboard/new/${course.id}` },
            { label: "Delete course", variant: "destructive", onClick: () => setPendingDelete(course) },
          ]}
        />
      ),
    },
  ];

  return (
    <VStack gap={4}>
      <TextInput
        label="Filter by title"
        isLabelHidden
        placeholder="Filter by title"
        type="search"
        width={320}
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />
      <Table
        data={rows}
        columns={columns}
        idKey="id"
        hasHover
        plugins={{ sort: sortPlugin }}
        emptyState={<EmptyState title="No courses found" isCompact />}
      />
      {pageCount > 1 && (
        <HStack hAlign="end">
          <Pagination page={currentPage} totalPages={pageCount} onChange={setPage} />
        </HStack>
      )}
      <AlertDialog
        isOpen={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete course?"
        description={`"${pendingDelete?.title ?? ""}" will be permanently deleted, with its chapters and enrolments.`}
        actionLabel="Delete course"
        isActionLoading={isDeleting}
        onAction={deleteCourse}
      />
    </VStack>
  );
};

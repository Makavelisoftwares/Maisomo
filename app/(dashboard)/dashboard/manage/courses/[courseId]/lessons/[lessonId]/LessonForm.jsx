"use client";

import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EditorField } from "@/components/EditorField";
import { UploadField } from "@/components/UploadField";
import { call, errorMessage } from "@/lib/client";

export function LessonForm({ lesson }) {
  const router = useRouter();
  const toast = useToast();
  const [title, setTitle] = useState(lesson.title);
  const [content, setContent] = useState(lesson.content);
  const [videoUrl, setVideoUrl] = useState(lesson.videoUrl ?? "");
  const [savedVideo, setSavedVideo] = useState(lesson.videoUrl ?? "");
  const [busy, setBusy] = useState(false);

  // Picks up the link after a video upload, without discarding unsaved text
  if ((lesson.videoUrl ?? "") !== savedVideo) {
    setSavedVideo(lesson.videoUrl ?? "");
    setVideoUrl(lesson.videoUrl ?? "");
  }

  const url = `/api/lessons/${lesson.id}`;
  const save = async () => {
    setBusy(true);
    try {
      await call("patch", url, { title, content, videoUrl });
      toast({ body: "Lesson saved" });
      router.refresh();
    } catch (error) {
      toast({ body: errorMessage(error), type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <VStack gap={4}>
      <TextInput label="Lesson title" value={title} onChange={setTitle} />
      <TextInput
        label="Video link"
        description="Paste a YouTube or Vimeo link, or upload a video below"
        isOptional
        type="url"
        value={videoUrl}
        onChange={setVideoUrl}
      />
      <HStack>
        <UploadField endpoint="lessonVideo" method="patch" url={url} field="videoUrl" success="Video uploaded" />
      </HStack>
      <EditorField label="Lesson text and images" value={content} onChange={setContent} />
      <HStack>
        <Button label="Save lesson" variant="primary" isLoading={busy} onClick={save} />
      </HStack>
    </VStack>
  );
}

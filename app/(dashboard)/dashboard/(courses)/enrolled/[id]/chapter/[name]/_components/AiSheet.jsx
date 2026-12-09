"use client";

import { Button } from "@astryxdesign/core/Button";
import { ChatComposer } from "@astryxdesign/core/Chat";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { Markdown } from "@astryxdesign/core/Markdown";
import { Spinner } from "@astryxdesign/core/Spinner";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import axios from "axios";
import { Bot, Copy, Sparkles } from "lucide-react";
import { useState } from "react";

export const AiSheet = ({ params }) => {
  const courseId = params?.id;
  const chapterId = params?.name;
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const ask = async (url, body) => {
    try {
      setIsLoading(true);
      const response = await axios.post(url, body);
      setContent(response.data);
    } catch (error) {
      console.log(error);
      toast({ body: "The assistant could not answer. Please try again.", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const submitQuestion = (value) => {
    if (!value.trim() || isLoading) return;
    setQuestion("");
    ask("/api/question", { courseId, chapterId, question: value });
  };

  const copy = async () => {
    await navigator.clipboard.writeText(content);
    toast({ body: "Answer copied" });
  };

  return (
    <>
      <Button label="AI assistant" variant="primary" icon={<Bot size={16} />} onClick={() => setIsOpen(true)} />
      <Drawer isOpen={isOpen} onOpenChange={setIsOpen} label="AI assistant" width={480}>
        <Layout
          header={
            <DrawerHeader
              title="MAiSOMO AI assistant"
              subtitle="Ask about this course and chapter."
              onOpenChange={setIsOpen}
            />
          }
          content={
            <LayoutContent>
              {isLoading ? (
                <Spinner label="MAiSOMO is thinking…" />
              ) : content ? (
                <VStack gap={3} hAlign="start">
                  <Button label="Copy answer" size="sm" variant="ghost" icon={<Copy size={14} />} onClick={copy} />
                  <Markdown headingLevelStart={3}>{String(content)}</Markdown>
                </VStack>
              ) : (
                <EmptyState
                  title="Ask a question"
                  description="Or get the key concepts of this chapter, with books and links to go further."
                />
              )}
            </LayoutContent>
          }
          footer={
            <LayoutFooter hasDivider padding={4}>
              <VStack gap={2}>
                <Button
                  label="Explain key concepts"
                  icon={<Sparkles size={16} />}
                  isDisabled={isLoading}
                  onClick={() => ask("/api/ai", { courseId, chapterId })}
                />
                <ChatComposer
                  value={question}
                  onChange={setQuestion}
                  onSubmit={submitQuestion}
                  placeholder="Ask me a question…"
                />
              </VStack>
            </LayoutFooter>
          }
        />
      </Drawer>
    </>
  );
};

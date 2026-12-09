"use client";

import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { HStack } from "@astryxdesign/core/HStack";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/Modal";
import { call, errorMessage } from "@/lib/client";

const types = [
  { value: "SINGLE", label: "Multiple choice (one answer)" },
  { value: "MULTIPLE", label: "Multiple choice (several answers)" },
  { value: "TRUE_FALSE", label: "True or false" },
  { value: "SHORT_TEXT", label: "Short written answer" },
];

const blank = [{ text: "", isCorrect: true }, { text: "", isCorrect: false }];
const trueFalse = [{ text: "True", isCorrect: true }, { text: "False", isCorrect: false }];

function QuestionForm({ question, url, method, onClose }) {
  const router = useRouter();
  const toast = useToast();
  const [type, setType] = useState(question?.type ?? "SINGLE");
  const [prompt, setPrompt] = useState(question?.prompt ?? "");
  const [points, setPoints] = useState(question?.points ?? 1);
  const [options, setOptions] = useState(question?.options ?? blank);
  const [busy, setBusy] = useState(false);

  const changeType = (value) => {
    setType(value);
    if (value === "TRUE_FALSE") setOptions(trueFalse);
    else if (type === "TRUE_FALSE") setOptions(blank);
  };

  const update = (index, patch) =>
    setOptions((current) =>
      current.map((option, i) => {
        if (i === index) return { ...option, ...patch };
        // Only one option can be right unless several answers are allowed
        return patch.isCorrect && type !== "MULTIPLE" ? { ...option, isCorrect: false } : option;
      })
    );

  const save = async () => {
    setBusy(true);
    try {
      await call(method, url, { type, prompt, points, options: options.filter((o) => o.text.trim()) });
      toast({ body: "Question saved" });
      onClose();
      router.refresh();
    } catch (error) {
      toast({ body: errorMessage(error), type: "error" });
    } finally {
      setBusy(false);
    }
  };

  const written = type === "SHORT_TEXT";

  return (
    <VStack gap={4}>
      <Selector label="Question type" options={types} value={type} onChange={changeType} />
      <TextArea label="Question" value={prompt} onChange={setPrompt} rows={3} />
      <NumberInput label="Points" value={points} onChange={setPoints} min={1} max={100} isIntegerOnly />
      {options.map((option, index) => (
        <HStack key={index} gap={2} vAlign="end" wrap="wrap">
          <TextInput
            label={written ? `Accepted answer ${index + 1}` : `Option ${index + 1}`}
            value={option.text}
            isReadOnly={type === "TRUE_FALSE"}
            onChange={(text) => update(index, { text })}
          />
          {!written && (
            <CheckboxInput label="Correct" value={option.isCorrect} onChange={(isCorrect) => update(index, { isCorrect })} />
          )}
        </HStack>
      ))}
      {type !== "TRUE_FALSE" && options.length < 10 && (
        <HStack>
          <Button
            label={written ? "Add another accepted answer" : "Add option"}
            size="sm"
            onClick={() => setOptions([...options, { text: "", isCorrect: false }])}
          />
        </HStack>
      )}
      <HStack gap={2} hAlign="end">
        <Button label="Cancel" variant="ghost" onClick={onClose} />
        <Button label="Save question" variant="primary" isLoading={busy} onClick={save} />
      </HStack>
    </VStack>
  );
}

export function QuestionDialog({ label, variant, size, ...form }) {
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <Button label={label} variant={variant} size={size} onClick={() => setOpen(true)} />
      {isOpen && (
        <Modal title={label} onClose={() => setOpen(false)}>
          <QuestionForm {...form} onClose={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}

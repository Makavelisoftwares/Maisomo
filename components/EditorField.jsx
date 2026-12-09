"use client";

import { Field } from "@astryxdesign/core/Field";
import { useId } from "react";
import { Editor } from "./Editor";

export const EditorField = ({ label, value, onChange, error }) => {
  const id = useId();

  return (
    <Field
      label={label}
      inputID={id}
      isGroupLabel
      status={error ? { type: "error", message: error } : undefined}
      statusVariant="detached"
    >
      <Editor value={value} onChange={onChange} />
    </Field>
  );
};

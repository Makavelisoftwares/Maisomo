"use client";

import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { FormLayout } from "@astryxdesign/core/FormLayout";
import { HStack } from "@astryxdesign/core/HStack";
import { NumberInput } from "@astryxdesign/core/NumberInput";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, errorMessage } from "@/lib/client";

const emptyValue = { checkbox: false, number: 0 };

const initialValues = (fields) =>
  Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? emptyValue[f.type] ?? ""]));

function Field({ field, value, onChange, isDisabled }) {
  const { type = "text", name, defaultValue, options, optional, isDisabled: locked, ...props } = field;
  const common = { ...props, value, onChange, isDisabled: isDisabled || locked, isOptional: optional };

  if (type === "checkbox") return <CheckboxInput {...common} />;
  if (type === "textarea") return <TextArea {...common} htmlName={name} rows={5} />;
  if (type === "number") return <NumberInput {...common} htmlName={name} isIntegerOnly />;
  if (type === "select") return <Selector {...common} options={options} />;
  return <TextInput {...common} type={type} htmlName={name} />;
}

// A form described by plain data, so server pages can use it directly.
// `redirect` may contain ":id", replaced with the id the API returns.
export function ApiForm({
  fields,
  url,
  method = "post",
  extra,
  submitLabel = "Save",
  success = "Saved",
  redirect,
  resetOnSuccess,
  signOutAfter,
  onDone,
  onCancel,
}) {
  const router = useRouter();
  const toast = useToast();
  const [values, setValues] = useState(() => initialValues(fields));
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await call(method, url, { ...values, ...extra });
      toast({ body: success });
      if (signOutAfter) {
        await signOut({ callbackUrl: "/auth/sign-in" });
        return;
      }
      if (resetOnSuccess) setValues(initialValues(fields));
      onDone?.();
      if (redirect) router.push(redirect.replace(":id", result?.id ?? ""));
      router.refresh();
    } catch (error) {
      toast({ body: errorMessage(error), type: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <VStack gap={4}>
        <FormLayout>
          {fields.map((field) => (
            <Field
              key={field.name}
              field={field}
              value={values[field.name]}
              onChange={(value) => setValues((current) => ({ ...current, [field.name]: value }))}
              isDisabled={busy}
            />
          ))}
        </FormLayout>
        <HStack gap={2} hAlign="end">
          {onCancel && <Button label="Cancel" variant="ghost" onClick={onCancel} />}
          <Button label={submitLabel} type="submit" variant="primary" isLoading={busy} />
        </HStack>
      </VStack>
    </form>
  );
}

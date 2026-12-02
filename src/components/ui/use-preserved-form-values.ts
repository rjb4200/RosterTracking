"use client";

import { useActionState, useEffect, useRef, useState } from "react";

type FormAction<State> = (
  prev: State | undefined,
  formData: FormData,
) => Promise<State>;

/**
 * A tracked field's starting value, and what an absence from the submission
 * means. Conditional selects keep the value already shown when they are not
 * rendered; checkboxes are absent when unchecked, so they clear instead.
 */
export interface PreservedField {
  initial: string;
  whenAbsent?: "keep" | "clear";
}

type PreservedFields = Record<string, string | PreservedField>;

function normalizeFields(fields: PreservedFields) {
  return Object.fromEntries(
    Object.entries(fields).map(([name, value]) => {
      const field = typeof value === "string" ? { initial: value } : value;
      return [name, { initial: field.initial, whenAbsent: field.whenAbsent ?? "keep" }];
    }),
  ) as Record<string, { initial: string; whenAbsent: "keep" | "clear" }>;
}

/**
 * Keeps submitted field values across the reset React performs when a form
 * action completes.
 *
 * Edit forms stay on screen after saving, so the reset restores every field to
 * its default. The reset is applied in the same commit that ends the action, so
 * values must be reapplied in a later commit. This hook records what was
 * submitted, waits for the action to finish, then changes `resetKey` so the
 * tracked fields remount with the submitted values as their new defaults.
 *
 * The reset runs for rejected submissions too, which is where an uncontrolled
 * field would otherwise lose the draft the operator just typed.
 *
 * Only fields named in `fields` are tracked and remounted; every other field
 * keeps its existing behaviour.
 */
export function usePreservedFormAction<State>(
  action: FormAction<State>,
  fields: PreservedFields,
) {
  const submittedRef = useRef<Record<string, string> | null>(null);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(normalizeFields(fields)).map(([name, field]) => [
        name,
        field.initial,
      ]),
    ),
  );
  const [resetKey, setResetKey] = useState(0);

  const [state, formAction, pending] = useActionState<State | undefined, FormData>(
    async (prev, formData) => {
      const normalized = normalizeFields(fields);
      submittedRef.current = Object.fromEntries(
        Object.entries(normalized).map(([name, field]) => [
          name,
          formData.has(name)
            ? String(formData.get(name) ?? "")
            : field.whenAbsent === "clear"
              ? ""
              : field.initial,
        ]),
      );
      return action(prev, formData);
    },
    undefined,
  );

  useEffect(() => {
    if (pending || !submittedRef.current) return;
    const submitted = submittedRef.current;
    submittedRef.current = null;
    setValues(submitted);
    setResetKey((current) => current + 1);
  }, [pending]);

  return { state, formAction, pending, resetKey, values };
}

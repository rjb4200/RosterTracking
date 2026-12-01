"use client";

import { useActionState, useEffect, useRef, useState } from "react";

type FormAction<State> = (
  prev: State | undefined,
  formData: FormData,
) => Promise<State>;

/**
 * Keeps submitted field values across the reset React performs when a form
 * action completes.
 *
 * Edit forms stay on screen after saving, so the reset restores every field to
 * its default: a saved <select> falls back to its first option, and a select
 * driven by component state silently loses its selection in the DOM. The reset
 * is applied in the same commit that ends the action, so the values must be
 * reapplied in a later commit. This hook records what was submitted, waits for
 * the action to finish, then changes `resetKey` so the tracked fields remount
 * with the submitted values as their new defaults.
 *
 * Only fields named in `initialValues` are tracked and remounted; every other
 * field keeps its existing behaviour.
 */
export function usePreservedFormAction<State>(
  action: FormAction<State>,
  initialValues: Record<string, string>,
) {
  const submittedRef = useRef<Record<string, string> | null>(null);
  const [values, setValues] = useState(initialValues);
  const [resetKey, setResetKey] = useState(0);

  const [state, formAction, pending] = useActionState<State | undefined, FormData>(
    async (prev, formData) => {
      submittedRef.current = Object.fromEntries(
        Object.keys(initialValues).map((name) => [
          name,
          // A conditional select may be absent from the submission; keep the
          // value it already showed rather than treating it as cleared.
          formData.has(name)
            ? String(formData.get(name) ?? "")
            : (initialValues[name] ?? ""),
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

# Design

## Context

See `proposal.md` for motivation. The dropdown change introduced `usePreservedFormAction` in `src/components/ui/use-preserved-form-values.ts`: it records submitted values, waits for the action to settle, then bumps a `resetKey` so tracked controls remount with the submitted values after React's native form reset.

That hook currently tracks only the field names passed in `initialValues` and treats a field missing from the submission as "keep the value already shown". That rule exists for conditional selects (for example Rounding, which is absent when Kind is not Supplies). It does not fit checkboxes, where absence means unchecked.

Text inputs and textareas in the corrected forms are still uncontrolled with `defaultValue` from the record, so the reset returns them to their pre-save value. The class subject form is also used to add a new subject, where clearing after save is intentional.

## Implementation finding

The reproduction changed the plan: **successful saves already kept text and checkbox values.** Base UI's `FieldControl` re-syncs its default value when revalidation returns the saved record (it warns about this in development), and controlled fields are reapplied on the commit that follows the reset. Native textareas behaved the same way.

The real defect was the **rejected-save path**. A server-side validation error returns no new record, so no new defaults arrive: the reset restores the pre-save value and an uncontrolled field loses the draft the operator just typed. That case failed in the browser before this change and passes with it.

Two consequences for the implementation:

- The guard is applied for correctness and to stop relying on Base UI's default-value side effect, but the decisive coverage is the rejected-save scenario.
- The class subject form's controlled lesson plan re-applied its own state on the commit after a reset, so the add form never cleared that field. A successful add now clears the subject drafts explicitly; editing a subject keeps them.

## Goals / Non-Goals

**Goals:**
- Preserve submitted text, textarea, and checkbox values on the six edit forms after any completed action.
- Keep the existing dropdown behaviour and dependent-field rules unchanged.
- Express "absent from the submission" per field so checkboxes and conditional selects can differ.

**Non-Goals:**
- Preserve values on create forms that redirect, or on the "add subject" flow where clearing is intended.
- Preserve password fields.
- Replace the form system or make every input controlled.
- Change validation, persistence, or permissions.

## Decisions

### 1. Extend the existing hook rather than add a second mechanism

Field entries become descriptors: `{ initial: string; whenAbsent?: "keep" | "clear" }`. The default stays `"keep"`, so the current dropdown call sites are unchanged. Checkboxes declare `"clear"`, because an unchecked box is omitted from `FormData`.

**Alternative:** a separate hook for text and checkbox controls. Rejected: two reset mechanisms would drift, and the timing problem is identical.

**Alternative:** controlled state for every input. Rejected: it needs a state slice per field, risks stale props during revalidation, and does not by itself survive the native reset.

### 2. Remount each tracked control with its submitted value

Text inputs and textareas get `key={resetKey}` and `defaultValue={submitted.x}`. Checkboxes get `key={resetKey}` and `defaultChecked={submitted.x === "on"}` (or `=== "true"` where a hidden companion field supplies `"false"`). Controlled fields already bound to state (for example the subject lesson plan) need only the key so the state value is reapplied on remount.

Remounting is limited to controls named in the tracked set; everything else keeps its current behaviour.

**Alternative:** update `defaultValue` without remounting. Rejected: the reset already ran, and React does not reapply an unchanged prop.

### 3. Track only edit-mode fields

The guard is applied when the form represents an existing record. The class subject form passes no tracked fields when it is the "add subject" variant, so a successful add still clears the form. Create pages that redirect are unaffected. Password inputs are never tracked.

**Alternative:** track add forms too. Rejected: retaining an added subject's values invites accidental duplicate adds and is outside the spec.

### 4. Keep dependent behaviour explicit

Kind changes still clear Maps to; curriculum changes still clear the chapter and adjust the lesson plan; those remain state-driven and are not tracked as preserved values. The guard only reapplies what the user submitted.

## Risks / Trade-offs

- [Remounting a field loses focus and caret position after save] → Remount happens only once per completed action, and saving already moves focus to the button.
- [Absence semantics mis-set for a field] → Descriptors are declared explicitly per control, with the safe `"keep"` default; tests cover an unchecked box and a conditional select.
- [An add-in-place form keeps values it should clear] → Tracked fields are passed only in edit mode; a test asserts the add flow still clears.
- [Fields bound to state lose their state on remount] → State lives in the component, not the DOM; remounting reapplies it, as the dropdown change already demonstrated.
- [Hidden companion fields double-submit a checkbox value] → Use the same first-value semantics the server already relies on (`"true"`/`"false"`), and assert the stored result.

## Migration Plan

No database change. Ship as application code through the normal PR path; rollback is a Vercel deployment rollback with no data implications.

# Design

## Context

See `proposal.md` for motivation. Training Categories uses `useActionState` with a form action. Category type and Maps to are controlled by React state, while External certification uses a native select with `defaultValue`. The update action persists all fields, revalidates the record and catalog paths, and returns an empty success state without navigating away.

React's documented action behavior resets uncontrolled fields when an action completes normally, including actions that return a validation error. Default-based selects, refreshed server props, and retained client components therefore need an explicit state policy. The user's External certification reproduction is reliable, but no browser reproduction or database inspection has yet been performed by the agent.

Other candidates include default-based selects in class/component edit forms, MTU catalog items, and staff accounts. The shared Input component wraps Base UI; a global change there would have much wider consequences and would not directly repair native selects.

Design is included because this is a cross-screen state policy with runtime behavior that must be distinguished from persistence failures.

## Goals / Non-Goals

**Goals:**
- Give affected dropdowns one explicit draft owner, independent of automatic native form resets.
- Keep successful saves, rejected submissions, and subsequent submissions consistent.
- Apply the same minimal pattern to confirmed same-cause defects while retaining existing dependent-field rules.

**Non-Goals:**
- Replace the application's form system or convert every input to controlled state.
- Change create-form redirects, intentional create-form clearing, workspace closing behavior, or password-field clearing.
- Introduce a form library, schema migration, issuer catalog changes, or a database repair.
- Solve unrelated cache, concurrency, or dropdown-option availability problems discovered during the audit.

## Decisions

### 1. Reproduce first and audit by behavior

Start with a browser regression that changes External certification to a non-first option and checks the live selection after the save has completed. Compare the submitted value, persisted value, and rendered selection using isolated test fixtures.

Inventory staff edit forms that combine default-based selects and form actions. Record each candidate's save lifecycle (stays open, closes, or redirects), observed result, and whether it needs correction. Modify confirmed same-cause cases; do not assume every `defaultValue` is defective.

**Alternative:** Mechanically convert every default-based input. Rejected because it expands scope, risks intentional reset behavior, and obscures the actual mechanism.

### 2. Reapply the submitted value after the reset commits

React resets the form with a native `form.reset()` in the commit that ends the action, and React's next commit only touches controls whose props changed. A controlled `value` therefore does not repair a select whose stored state already matches; a trial conversion of External certification to controlled state did not change the symptom.

The chosen approach records the submitted values at submit time, waits for the action to settle, then bumps a `resetKey` in a later commit so the tracked selects remount from the submitted values. This is ordering-safe: any remount after the reset commit wins, whether the action succeeded or returned an error.

**Alternative:** Controlled draft state only. Rejected after the reproduction showed it does not restore the DOM after the reset.

**Alternative:** Refresh the browser or force-remount the entire form after saving. Rejected because it masks the state problem, disrupts focus, and would discard drafts React's reset already cleared.

**Alternative:** Remove `revalidatePath`. Rejected because other page content still needs fresh server data.

### 3. Define ownership across the save lifecycle

The record's submitted draft owns the displayed selection while editing and after
rejected submissions. The hook applies it in the commit after the action settles, so
saving alone never replaces it with a default.

Retain the form's existing record-identity boundary. The corrected components are
rendered per record page; navigating between records mounts a fresh page tree, so a
draft from one record is not reused. Avoid adding an unconditional props-to-state effect,
which would overwrite drafts during revalidation.

Conditional fields that are absent from a submission keep the value already shown rather
than being treated as cleared. Disable nothing globally; the submit button's existing
pending state remains the only control-flow gate.

**Alternative:** Update `defaultValue` alone. Rejected as the default strategy because initial selection and reset-time defaults are not a reliable draft owner across this lifecycle.

### 4. Preserve intentional dependency behavior

Category type changes must still clear Maps to and filter opposite-kind options. Saving alone must not invoke those user-change rules. Keep existing controlled selections intact when correcting External certification; avoid keyed remounts based on the whole record or a save counter.

### 5. Verify the displayed selection before any refresh

Extend browser coverage with isolated training-category fixtures and explicit waits for saving to finish. Assert both option value and visible label where useful. Cover issuer changes, clearing, repeated unchanged submission, and a deterministic server-side rejection (for example, a fixture-scoped duplicate category code), then correct and resubmit.

Use refresh or a separate record read afterward to verify persistence, not as a step that hides the display defect. Add focused coverage for every additional corrected form, with a second representative screen establishing that the pattern is not training-category-specific if another affected screen is found.

## Risks / Trade-offs

- [Controlled drafts can become stale when switching records] → Respect record identity and add navigation coverage for components reused across records.
- [Revalidation can overwrite unsaved selections through an eager synchronization effect] → Keep drafts local; reconcile only explicit record changes or successful canonical responses.
- [A UI-only defect can become a persisted change on the next submission] → Require a second unchanged save in regression coverage.
- [Server validation errors also complete actions normally] → Test a server rejection rather than relying on browser required-field validation.
- [A broad audit could become a form rewrite] → Record unaffected candidates and defer unrelated defects; change only same-cause dropdown behavior.
- [Mutable tests could alter real reference data or other tests' fixtures] → Use unique isolated records and only the dedicated end-to-end database; do not run against development or production records.

## Migration Plan

No data migration or seed change is required. Implement and verify against isolated test data, then deploy through the normal application workflow. Existing records and field representations remain compatible.

Rollback is an application-code rollback only; it does not require reverting data or migrations. No deployment or database write is authorized by this planning change.

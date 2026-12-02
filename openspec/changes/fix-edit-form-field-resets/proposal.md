# Proposal

## Why

The dropdown fix left the other controls in the same edit forms broken. React resets the whole form when an action completes, so after saving, text inputs and checkboxes show their pre-save values until the page is refreshed. Saving again in that state submits the stale values and can revert a change that was saved correctly.

## What Changes

- Preserve submitted text inputs, textareas, and checkboxes across the action reset in the six edit forms already corrected for dropdowns: training category, MTU catalog item, class details, class subject, staff account, and instructor profile.
- Keep the displayed values correct after a successful save, after a server-side validation error, and after an unchanged second save.
- Leave intentional resets alone: create forms that redirect, password fields, and fields whose value is deliberately cleared by a dependent change.
- Extend the browser regression suite to cover text and checkbox retention on a representative form and the validation-error path.
- Record the shared root cause once, so future edit forms can adopt the same guard.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `staff-edit-form-state`: the capability currently covers dropdown selections only. It gains requirements for text inputs, textareas, and checkboxes in staff edit forms, including successful saves, rejected submissions, and repeated saves.

## Impact

- `src/components/ui/use-preserved-form-values.ts` — extend the guard to text and checkbox controls, or add a companion helper with the same reset-aware behaviour.
- The six corrected forms: `training-code-form.tsx`, `mtu-item-form.tsx`, `class-form.tsx`, `component-form.tsx`, `account-detail-form.tsx`, `profile-form.tsx`.
- `tests/e2e/edit-dropdown-state.spec.ts` (or a renamed/extended spec) for text and checkbox coverage.
- No database migrations, dependency changes, permission changes, or production-data operations.

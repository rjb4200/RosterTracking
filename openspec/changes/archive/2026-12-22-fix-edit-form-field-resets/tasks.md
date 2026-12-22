# Tasks

## 1. Reproduce and extend the guard

- [x] 1.1 Add a focused browser test that changes a training category's Title and Pin to top, saves, and asserts the live field values before refresh; the successful-save case already retained them (Base UI re-syncs defaults), while the rejected-save case lost the typed Title, which was recorded as the real defect.
- [x] 1.2 Extend `usePreservedFormAction` to accept per-field descriptors with `whenAbsent: "keep" | "clear"`, defaulting to `"keep"`; the existing dropdown tests pass unchanged.
- [x] 1.3 Apply the guard to the training category Code, Title, and Pin to top controls; the rejected-draft test passes, an unchecked pin is covered, and the create flows still redirect.

## 2. Apply to the remaining edit forms

- [x] 2.1 Apply the guard to MTU catalog Name, Unit label, Per-class quantity, Per-student quantity, Sort order, and Requires a mileage estimate; covered by a browser test for a renamed transport item and its mileage checkbox.
- [x] 2.2 Apply the guard to class details Class name, Course number, Course description, access PIN, and internal-certificate checkbox; covered by a browser test on a zero-subject class, including a repeated save and refresh.
- [x] 2.3 Apply the guard to the class subject form in edit mode only (Subject title, Class name, Lesson plan); the edited subject retains its values, and adding a subject clears the add form.
- [x] 2.4 Apply the guard to staff account Display name, Email, and MTU instructor, and to instructor profile Email, FFN, and EMS provider number; covered by a browser test that also confirms the password field stays empty.

## 3. Error and repeat paths

- [x] 3.1 Cover a server-rejected edit: typed text and checkbox state survive the error, storage is unchanged, and the corrected save stores the retained values.
- [x] 3.2 Cover saving twice without changes: displayed and stored values stay correct for text and checkbox fields.
- [x] 3.3 Run the focused browser regressions twice and confirm no order dependence or controlled-input warnings.

## 4. Verification

- [x] 4.1 Run `npm run check`, `npm run test`, and `npm run build`; record results.
- [x] 4.2 Run `npm run verify` with the test databases configured and confirm the integration suite runs without skips.
- [x] 4.3 Review the final diff against the spec and design; confirm no dependency, schema, permission, or production-data changes, and that create/password flows are unchanged.

## Workflow follow-up

- Sync and archive this change after the release is verified in the target environment.

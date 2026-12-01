# Tasks

## 1. Reproduce and fix Training Categories

- [x] 1.1 Read the installed Next.js form/action guides and current React form-reset documentation, then add an isolated browser regression for changing External certification to NAEMT; verify it fails on the live post-save selection before refresh and record the actual submitted, persisted, and displayed values.
- [x] 1.2 Preserve the External certification draft across the action's form reset using the shared reset guard, keep the field name and empty-string convention, and retain server revalidation; verify the reproduction passes with no controlled/uncontrolled warning.
- [x] 1.3 Extend the same browser coverage for switching nonempty issuers, clearing the issuer, and saving twice without changes; verify selections immediately after each completed save and again after refresh.
- [x] 1.4 Add a deterministic server-validation rejection using isolated category fixtures, then correct and resubmit; verify the draft issuer survives the error, storage remains unchanged on rejection, and the corrected submission saves the selected issuer.
- [x] 1.5 Cover unchanged Category type/Maps to and intentional kind-change mapping clearing; verify the issuer fix does not reset unrelated selections or restore an incompatible mapping.

## 2. Audit and correct equivalent dropdown defects

- [x] 2.1 Inventory default-based dropdowns with form actions across staff edit forms, including classes/components, MTU catalog, and accounts; deliver an audit note in this change directory listing paths, save lifecycle, observed behavior, and fix/no-fix rationale.
- [x] 2.2 Reproduce candidate defects using isolated test records and apply controlled draft ownership only to confirmed same-cause cases; verify every corrected form with focused browser coverage for post-save selection, unchanged second save, and validation-error preservation.
- [x] 2.3 Check record identity, canonical saved values, intentional resets, and dependent selections in each corrected form; verify reused forms initialize correctly when navigating between records and document unaffected create/close/redirect behavior in the audit note.

## 3. Cross-screen verification

- [x] 3.1 Run focused browser regressions across the configured browser projects and repeat the affected tests to detect order dependence; record commands and results, using only the dedicated end-to-end database.
- [x] 3.2 Run `npm run check`, `npm run test`, and `npm run build`, plus the broader browser suite when its isolated environment is available; record results and explicitly identify any skipped or blocked checks.
- [x] 3.3 Review the final diff against the specification and audit note; verify no unrelated form redesign, dependency changes, schema migrations, production-data operations, or changes to existing permissions and dropdown option sets are included.

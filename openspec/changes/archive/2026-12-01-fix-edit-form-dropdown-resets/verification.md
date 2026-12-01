# Verification

## Reproduction (before the fix)

Command: `npx playwright test tests/e2e/edit-dropdown-state.spec.ts --project chromium --workers 1 --reporter line`

The isolated regression failed on the original application:

- Submitted External certification: `naemt`.
- Persisted `external_cert_issuer`: `naemt` (queried from the test record).
- Live dropdown value after save: empty string (No external certification).
- Target: dedicated `roster_e2e` database; fixtures removed in test teardown.

The installed Next.js forms and server-actions guides were read, together with the
current React documentation via Context7. React documents automatic form reset for
normally completed actions, including returned validation errors.

## Root cause

Reading the bundled React DOM client (`react-dom-client.development.js` in the
installed Next.js build) shows the reset is a native `form.reset()`:

- `startHostTransition` calls `requestFormReset` when the action is dispatched, and the
  reset is applied during the commit that ends the action (`recursivelyResetForms`
  runs after host mutations).
- A native reset restores each control to its DOM default and writes no React state.
  React's next commit only updates a control whose props changed, so a `<select>`
  driven by `defaultValue` or by unchanged component state keeps the reset option in
  the DOM while React still holds the intended value.

A trial conversion of External certification to a controlled `value`/`onChange` select
did not fix the symptom, confirming that controlled state alone is insufficient.

## Fix

`src/components/ui/use-preserved-form-values.ts` (`usePreservedFormAction`):

1. Records the submitted values at submit time.
2. Waits for the action to settle (`pending` becomes false) so the reset commit has
   already been applied.
3. Updates the stored values and bumps `resetKey` in a later commit, remounting the
   tracked selects from the submitted values.

Applied to the corrected forms listed in `audit.md`. Fields outside the tracked set keep
their existing behaviour.

## Automated evidence

Focused browser regressions in `tests/e2e/edit-dropdown-state.spec.ts`:

- Training category External certification: NAEMT saved and displayed, then
  `naemt` → `aha` → `other` → cleared, each with a second unchanged save and a refresh
  check. Console monitored for controlled/uncontrolled warnings (none).
- Training category validation failure: rejected duplicate code keeps the draft issuer,
  kind, and mapping; storage is unchanged; correcting the code saves the draft issuer.
- Mapping rules: changing kind clears Maps to and filters to the opposite kind;
  navigating to another record does not reuse the previous draft.
- MTU catalog item: Kind and Rounding survive a save, a repeated save, and refresh.
- Class details and subject: Training site, Host agency, and Category survive saves,
  a repeated save, and refresh.
- Staff account: Account level, Status, and Fire Instructor level survive saves, a
  repeated save, and refresh.

Commands run:

| Command | Result |
| --- | --- |
| `npx playwright test tests/e2e/edit-dropdown-state.spec.ts --project chromium --workers 1 --reporter line` | 5 passed |
| `npx playwright test tests/e2e/edit-dropdown-state.spec.ts --project chromium --workers 1 --repeat-each 2 --reporter line` | 10 passed |
| `npm run check` | passed (one pre-existing `noDocumentCookie` warning in `staff-email-dismiss-button.tsx`) |
| `npm run test` | 77 files, 524 tests passed |
| `npm run build` | passed |
| `npx playwright test --project chromium --reporter line` | 104 passed, 4 failed, 9 skipped (see below) |

Mutating browser coverage runs on chromium only, following the repository convention for
specs that write shared records; the other projects run the suite's read-only journeys
and skip these specs.

### Full-suite failures

None of the four failures touch this change's surface, and each was investigated:

- `cross-site-sign-in.spec.ts:60` and `student-sign-in.spec.ts:118` passed when rerun
  alone; the suite is documented as load-sensitive, and these ran under five workers.
- `initial-certification-programs.spec.ts:20` passed alone after `npm run db:reset:e2e`;
  its first run was affected by leftover data from the parallel suite.
- `completion-certificates.spec.ts:35` fails because this environment has no
  `RESEND_API_KEY`, so the participant stays `not_sent` and the control reads "Send"
  while the spec expects "Resend". It is an email-configuration limitation, not a
  dropdown regression.

The new spec leaves a uniquely named class and its site behind (other class specs do the
same); `npm run db:reset:e2e` clears them.

## Known limitation

Text inputs and checkboxes in the corrected forms still reset to their pre-save values
after a successful save, because a native reset covers every field. This is outside the
dropdown requirement of this change and is recorded in `audit.md` as a follow-up.

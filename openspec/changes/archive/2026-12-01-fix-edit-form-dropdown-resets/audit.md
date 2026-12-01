# Edit-form dropdown audit

Scope: staff edit forms that stay on screen after saving and contain dropdowns whose
display depends on browser defaults or component state. React resets a form's native
fields when a form action completes (see `verification.md` for the runtime evidence),
so any such dropdown reverts to its default until the next render that changes it.

The fix is the shared `usePreservedFormAction` hook in
`src/components/ui/use-preserved-form-values.ts`: it records the submitted values,
waits for the action to settle, then bumps a `resetKey` so the tracked dropdowns
remount with the submitted values after React's reset commit.

| Screen | File | Dropdowns | Save lifecycle | Result |
| --- | --- | --- | --- | --- |
| Training category record | `src/app/staff/(protected)/training-codes/training-code-form.tsx` | Category type, External certification, Maps to | Stays open (`{}` state) | Fixed; reproduced by test and covered by three browser tests |
| MTU catalog item | `src/app/staff/(protected)/mtu-catalog/mtu-item-form.tsx` | Kind, Rounding (Supplies only) | Stays open | Fixed; covered by a browser test |
| Class details | `src/app/staff/(protected)/classes/class-form.tsx` | Training site, Host agency, Course type, EMS category, MTU usage selects | Stays open on `/classes/[id]/edit`; closes the workspace area in the review screen | Fixed; covered by a browser test on the edit screen |
| Class subject | `src/app/staff/(protected)/classes/component-form.tsx` | Category, Curriculum, Chapter | Stays open on the edit screen | Fixed with the same pattern; covered by the class-edit browser test |
| Staff account | `src/app/staff/(protected)/accounts/account-detail-form.tsx` | Account level, Status | Stays open | Fixed; covered by a browser test |
| Instructor profile | `src/app/staff/(protected)/profile/profile-form.tsx` | Fire Instructor level | Stays open on the profile and account pages | Fixed; covered by the account browser test |
| Manage agencies, sites, curricula, chapters, students | `agency-form.tsx`, `site-form.tsx`, `curriculum-form.tsx`, `curriculum-chapter-form.tsx`, `student-form.tsx` | None (text inputs and checkboxes only) | Edit pages stay open | No dropdown fix required |

## Excluded by design

- Create forms (`/new` pages): the action redirects to the list, so the reset is not
  observable and no draft needs preserving.
- Review-workspace areas that close on save: the form is re-rendered from saved data
  when reopened, so a reset during the close is not visible.
- Password fields and create-only forms: clearing is intended.
- Non-dropdown fields (text inputs, checkboxes) in the corrected forms still reset to
  their pre-save values after a successful save. This is the same root cause but a
  different field type, and it is outside this change's dropdown requirement. It is
  recorded here as a follow-up risk: saving twice without refreshing can resubmit the
  pre-save text. Recommend a separate change to extend the same pattern to text fields
  and checkboxes.
- Composite workspace controls that read from state but contain no native select are
  unchanged; `MtuUsageFields` is remounted because it contains selects.

## Verification notes

- Training categories: the regression failed on the original code with
  submitted `naemt`, persisted `naemt`, displayed empty. It passes after the fix.
- Validation error path: rejected category code keeps the draft issuer, kind, and
  mapping, leaves storage unchanged, and saves the correction on resubmission.
- Repeated saves: every corrected screen is saved twice without changing the
  selection before a refresh check.

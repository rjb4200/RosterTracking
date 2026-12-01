# Proposal

## Why

Changing External certification on a Training Categories record reliably saves the chosen value but displays a different dropdown option until the page is refreshed. Similar symptoms reported elsewhere suggest a shared edit-form state problem, which can mislead staff and potentially overwrite correct data on a second save.

## What Changes

- Keep the Training Categories External certification selection correct immediately after saving, including when clearing an existing issuer.
- Audit staff edit-form dropdowns that use initial/default values with form actions; fix instances of the same reset defect rather than assuming every default-based field is broken.
- Preserve selected dropdown values when server-side validation rejects a save.
- Prevent an unchanged second save from submitting an unintended first-option fallback.
- Add browser regression coverage that checks the live form before refresh, repeated saves, validation failure, and persisted values after refresh.

## Capabilities

### New Capabilities

- `staff-edit-form-state`: Consistent dropdown draft and saved-state behavior across staff edit forms, including successful saves, validation failures, and repeated submissions.

### Modified Capabilities

None. Existing catalog management behavior remains; the new capability defines the cross-screen form-state contract.

## Impact

- Primary target: `src/app/staff/(protected)/training-codes/training-code-form.tsx` and its update action.
- Audit candidates include class detail/component forms, MTU catalog, staff accounts, and any other staff edit forms with default-based dropdowns and non-navigating form actions.
- Browser coverage in `tests/e2e/training-categories.spec.ts` and focused coverage for additional confirmed affected screens.
- No planned database migrations, dependency upgrades, permission changes, issuer-option changes, production-data changes, or general form redesign.
- The reported trigger is established by the user; the exact runtime reset mechanism remains to be reproduced during implementation.

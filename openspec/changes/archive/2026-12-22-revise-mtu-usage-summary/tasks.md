# Tasks

## 1. Report data

- [x] 1.1 Replace student detail rows with active attendance counts; verify the report query still scopes by MTU, period, and cancellation, counts guests, excludes removed attendance, and does not select student identities.
- [x] 1.2 Load per-class instructor assignments and MTU designations, scheduled end times, current category issuers, and the internal-certificate flag; verify the report query returns one row per class without multiplying counts or equipment rows.

## 2. Period aggregation

- [x] 2.1 Group designated instructor hours by staff ID across all roles; test repeated assignments across different classes, identical names, multiple instructors per class, and unchanged all-instructor totals.
- [x] 2.2 Aggregate equipment uses and scheduled hours per distinct class and item; test gaps, overlaps, credited hours differing from duration, and off-catalog notes.
- [x] 2.3 Group each class by issuer using category precedence and internal-certificate fallback; test external precedence, missing settings, and reclassification of a finalized class after a category edit.
- [x] 2.4 Use attendance counts for aggregate student metrics and supply estimates; verify existing totals, mileage, and supply behavior with report regression tests.

## 3. PDF and report verification

- [x] 3.1 Replace the student roster with the named MTU instructor breakdown, add the equipment-hours column and issuer section, and clarify the hours labels; verify rendered PDF text, absence of individual student details, empty-period output, and pagination.
- [x] 3.2 Run the existing authenticated report download smoke test and verify the revised PDF is generated for the selected period.

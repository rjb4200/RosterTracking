# Proposal

## Why

The MTU grant report needs named instructor hours and equipment usage time, not a student roster. It also needs to distinguish Winchester TEI certification from externally issued certification using the training categories staff maintain.

## What Changes

- Replace the named attendance section with a period breakdown of credited hours and classes taught per designated MTU instructor. Retain aggregate student counts and hours and course locations.
- Add Hours Used beside Class Uses for catalog equipment, using scheduled class duration rather than credited hours.
- Add a class list grouped by certification issuer: Winchester TEI, AHA, NAEMT, Other, and No issuer recorded. Read the current training category’s External Certification setting; staff set that field manually, without automatic guesses or backfill.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mtu-usage-summary`: Revise the downloadable PDF’s detail sections and add equipment and issuer reporting without changing the existing class scope.

## Impact

The report query, aggregation, PDF layout, and tests change. No schema migration, equipment entry form, training-category configuration, certificate delivery behavior, or official roster changes are in scope.

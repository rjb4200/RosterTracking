# Design

## Context

The MTU report already separates the scoped SQL query, period aggregation, and PDF rendering under `src/modules/reports/`. The query keeps one row per class, but loads individual attendance records for the roster and returns only a count for instructors. The certification-tracking change supplies the category issuer field, class certificate setting, and staff MTU designation this report needs.

## Goals / Non-Goals

**Goals:** Minimize personal data, retain existing period inclusion and totals, and keep scheduled equipment time distinct from credited instructor and student hours.

**Non-Goals:** Measure actual equipment run time, log teaching time by instructor or component, alter signed records, or assign issuer values to categories automatically.

## Decisions

1. **Keep one query row per class.** Replace identifiable student records and their joins with an active attendance count. Use that count for the inclusion check, aggregate student metrics, and supply estimates. Fetch assignments with staff ID, name, and current MTU designation in a separate per-class aggregate, avoiding an attendance × instructor × equipment join. Derive the existing all-instructor total from all assignments; key the named breakdown by staff ID so namesakes stay separate.
2. **Calculate scheduled duration from the union of component time intervals.** Use stored start and end instants, excluding gaps and avoiding double-counting overlaps. Add that duration once per distinct class and catalog item; retain off-catalog notes unchanged. This avoids using credited hours or counting overnight gaps in a first-start-to-last-end calculation. Accumulate time before formatting, so intermediate rounding does not skew totals.
3. **Read the current category settings for the operational report.** Use the EMS category’s nonblank issuer first and then the first selected Fire subject in component order, consistent with certificate resolution. Use the class’s internal-certificate flag only for the blank-issuer fallback. Do not decrypt snapshots or infer delivery: manual category corrections should affect regenerated reports, not finalized documents.
4. **Reuse the existing PDF tables.** Replace the attendance block with the named instructor totals, add a column beside Class Uses, and add an issuer-grouped class list. Keep location in the course list and label the existing top-line instructor total as all instructors.

## Risks / Trade-offs

- **Scheduled duration is not measured equipment time** → Add a note beside the equipment table explaining that listed equipment receives the scheduled duration of each class.
- **Changing a category may reclassify past classes** → Treat this as deliberate for the operational report; verify that delivery history and signed documents remain untouched.
- **Removing detailed attendance could affect supply calculations** → Verify aggregate counts and per-student supply estimates against the old behavior, including removed attendance and guests.
- **Staff designations may change** → The report uses current staff designations; it does not reconstruct eligibility at the time of teaching.

## Migration Plan

No new migration or data backfill. Roll out after the existing certification-tracking schema is available. Staff can set issuer values manually in Training Categories. Rolling back the report code needs no database rollback.

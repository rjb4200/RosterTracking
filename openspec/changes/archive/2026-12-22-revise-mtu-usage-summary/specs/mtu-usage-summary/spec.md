# MTU Usage Summary Spec Delta

## ADDED Requirements

### Requirement: MTU Usage Summary named instructor hours

The report SHALL list each designated MTU instructor assigned to an included class by name, with their number of classes taught and total credited hours. Each included assignment SHALL contribute the class's full credited hours regardless of Lead, Assistant, or Additional role. The report SHALL distinguish this breakdown from the period total for all assigned instructors.

#### Scenario: Two designated instructors share a class
- **WHEN** a four-credit-hour class has two designated MTU instructors and one instructor without the designation
- **THEN** each designated instructor receives four credited hours and one class use in the named breakdown, the other instructor is not listed there, and the all-instructor total includes twelve hours

#### Scenario: One instructor teaches multiple classes
- **WHEN** the same designated instructor teaches multiple included classes in different assignment roles
- **THEN** the report shows one row for that instructor and sums their classes and credited hours

#### Scenario: No designated instructors
- **WHEN** no included class has an assigned instructor with the designation
- **THEN** the named breakdown is empty without suppressing the rest of the report

### Requirement: MTU Usage Summary certification issuer

The report SHALL list each included class under AHA, NAEMT, or Other when its applicable training category currently has that External Certification value. If it is blank or missing, the report SHALL show Winchester TEI when the class is configured to issue its own certificate, and No issuer recorded otherwise. These labels SHALL describe configuration, not prove delivery.

#### Scenario: External issuer takes precedence
- **WHEN** the applicable category is set to AHA, NAEMT, or Other and the class also issues a local hours record
- **THEN** the class appears only in the corresponding external group, with its name, date, and course number when available

#### Scenario: Class has multiple category sources
- **WHEN** an included class has both an EMS category and Fire subjects
- **THEN** the report uses the EMS category’s external issuer if set, otherwise the external issuer of the first selected Fire subject in component order, if set

#### Scenario: No category issuer is configured
- **WHEN** an included class has no applicable external issuer
- **THEN** the report does not infer one from the title and shows Winchester TEI only if internal certificate issuance is enabled, otherwise No issuer recorded

#### Scenario: Category issuer is edited after finalization
- **WHEN** an administrator updates a category's External Certification setting
- **THEN** subsequent reports classify matching classes, including finalized classes, using the new setting without altering any finalized documents

## MODIFIED Requirements

### Requirement: MTU Usage Summary report

The system SHALL generate the MTU Usage Summary as a downloadable PDF for the selected time frame, organized for grant purchase tracking, with period totals, transportation mileage, course list, named MTU instructor hours, certification issuer, supplies, and equipment use. It SHALL NOT include individual student names, identifiers, or attendance details.

#### Scenario: Generate the MTU Usage Summary
- **WHEN** an authorized user selects the MTU Usage Summary and a time frame and generates it
- **THEN** the system produces a PDF with the required sections, retains aggregate student counts and hours, and shows training locations in the course list without an individual student roster

#### Scenario: A time frame with no matching classes
- **WHEN** the selected time frame contains no in-scope classes
- **THEN** the system produces the report showing zero totals and empty detail sections rather than failing

### Requirement: MTU Usage Summary equipment use

The report SHALL show catalog equipment used across the included classes, with Class Uses and Hours Used side by side. Each equipment item SHALL count once per class and receive that class's scheduled duration, not its credited hours. Scheduled duration SHALL exclude gaps between scheduled blocks and count overlapping time only once.

#### Scenario: Equipment is listed
- **WHEN** the same item was recorded in a three-hour class and a five-hour class
- **THEN** it shows two class uses and eight hours used

#### Scenario: Scheduled duration differs from credited hours
- **WHEN** a class has two nonoverlapping ninety-minute blocks separated by a gap and awards two credited hours
- **THEN** each catalog item recorded for that class receives one class use and three hours used

#### Scenario: Unstructured equipment notes have no calculated hours
- **WHEN** a class records equipment only as free-text notes
- **THEN** the report preserves the notes separately without adding them to the equipment totals

## REMOVED Requirements

### Requirement: MTU Usage Summary location and student list

**Reason**: The grant report needs named MTU instructor hours, not individual student attendance.
**Migration**: The PDF retains course locations and aggregate student counts and hours; use the existing class attendance records for authorized student-level lookup.

# MTU Usage Summary Specification

## Purpose
Provide the MTU Usage Summary, a downloadable period report that accounts for Mobile Training Unit use — hours, transportation mileage, locations, students, courses, supplies, and equipment — so grant purchase use can be tracked.

## Requirements

### Requirement: MTU Usage Summary report

The system SHALL generate the MTU Usage Summary as a downloadable PDF for the selected time frame, organized for grant purchase tracking, with period totals, transportation mileage, course list, named MTU instructor hours, certification issuer, supplies, and equipment use. It SHALL NOT include individual student names, identifiers, or attendance details.

#### Scenario: Generate the MTU Usage Summary
- **WHEN** an authorized user selects the MTU Usage Summary and a time frame and generates it
- **THEN** the system produces a PDF with the required sections, retains aggregate student counts and hours, and shows training locations in the course list without an individual student roster

#### Scenario: A time frame with no matching classes
- **WHEN** the selected time frame contains no in-scope classes
- **THEN** the system produces the report showing zero totals and empty detail sections rather than failing

### Requirement: MTU Usage Summary scope

The report SHALL include a class only when the class has the MTU reporting system selected, has at least one active attendance, is not cancelled, and its class date falls within the selected time frame. The class date SHALL be the earliest scheduled component start time. The class's state (draft, open, or finalized) SHALL NOT affect inclusion.

#### Scenario: An MTU class with sign-ins is included
- **WHEN** a class with MTU selected has at least one active attendance and its class date is within the time frame
- **THEN** the class is included in the report

#### Scenario: A class without MTU is excluded
- **WHEN** a class in the time frame does not have MTU selected
- **THEN** the class is excluded from the report

#### Scenario: An MTU class with no sign-ins is excluded
- **WHEN** a class with MTU selected has no active attendance
- **THEN** the class is excluded from the report

#### Scenario: A cancelled class is excluded
- **WHEN** a cancelled class otherwise matches the scope
- **THEN** the class is excluded from the report

#### Scenario: An open class with sign-ins is included
- **WHEN** an open or draft class with MTU selected has at least one active attendance and its class date is within the time frame
- **THEN** the class is included in the report

#### Scenario: A class outside the time frame is excluded
- **WHEN** a class's class date falls outside the selected time frame
- **THEN** the class is excluded from the report

### Requirement: MTU Usage Summary period totals

The report SHALL show the total instructor hours, total student hours, number of training sites, and number of students for the selected time frame, computed as: instructor hours as the sum over included classes of the class's credited hours multiplied by its instructor count; student hours as the sum over included classes of the class's credited hours multiplied by its student count; students as the total active attendance across included classes; and sites as the count of distinct training sites among included classes. A class's instructor count SHALL include its lead, assistant, and every additional instructor. A class's credited hours SHALL be the sum of its components' credited hours.

#### Scenario: Hours reflect class hours times people
- **WHEN** an included class has five credited hours, one instructor, and five students
- **THEN** the report counts five instructor hours and twenty-five student hours for that class

#### Scenario: Count every assigned instructor
- **WHEN** an included class has a lead, an assistant, and two additional instructors
- **THEN** the report counts four instructors for that class

#### Scenario: Multiply hours by the full instructor team
- **WHEN** an included three-hour class has a lead, an assistant, and one additional instructor
- **THEN** the report counts nine instructor hours for that class

#### Scenario: A student in two classes counts twice
- **WHEN** the same student has active attendance in two included classes
- **THEN** the student count includes that student once for each class

#### Scenario: Two classes at one site count as one site
- **WHEN** two included classes are held at the same training site
- **THEN** the site count is one

### Requirement: MTU Usage Summary transportation mileage

The report SHALL show transportation mileage as separate lines: the van estimate, POV mileage, and department vehicle mileage. Each line SHALL be the total mileage recorded for that vehicle across included classes.

#### Scenario: Mileage is split by vehicle
- **WHEN** included classes recorded mileage for the van, POV, and the department vehicle
- **THEN** the report shows the van estimate, POV mileage, and department vehicle mileage as separate lines

#### Scenario: A vehicle with no recorded mileage shows zero
- **WHEN** no included class recorded mileage for a given vehicle
- **THEN** that vehicle's line shows zero

### Requirement: MTU Usage Summary course list

The report SHALL show the list of courses taught by the included classes.

#### Scenario: Courses are listed
- **WHEN** the report is generated
- **THEN** it lists the courses taught by the included classes

### Requirement: MTU Usage Summary supplies

The report SHALL show the supplies used, totaled across the included classes.

#### Scenario: Supplies are totaled
- **WHEN** included classes used supplies
- **THEN** the report lists the supplies with their total quantity across the period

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

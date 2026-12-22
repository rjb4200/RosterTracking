# Class Creation Wizard Specification

## Purpose

Give authorized instructors a fast, reviewable guided path to create a scheduled class that is open for sign-in as soon as it is created, without exposing all setup choices at once.

## Requirements

### Requirement: Guided class creation

The system SHALL present class creation as a Destinations step first, then one step for each selected destination, then a shared class-and-schedule step, and a review step. It SHALL keep entered selections while staff move backward and forward, and SHALL show only the active step's inputs. The Destinations step SHALL let staff select Fire, KBEMS, and MTU, SHALL NOT offer FEMA, and SHALL require that MTU be selected together with Fire or KBEMS so a class is never MTU-only. The class-and-schedule step SHALL collect a non-empty set of delivery methods, a required training site, one class start time, a lead instructor, zero or one assistant instructor, any number of additional instructors, host agency, and optional student access PIN. When Fire is not selected, the step SHALL also collect the single subject duration. When Fire is selected, the Fire step SHALL collect each subject's duration and the class total SHALL be the sum of those durations; the lead instructor SHALL be fire-qualified. When neither Fire nor KBEMS is selected, the class-and-schedule step SHALL also collect a class name. Each selected destination SHALL contribute its own step, and that step SHALL collect the information its destination requires.

#### Scenario: Move through class creation
- **WHEN** authorized staff complete a valid step and choose Next
- **THEN** the system advances to the next step and retains the completed step's values

#### Scenario: Correct an earlier selection
- **WHEN** staff return to a previous step from a later step
- **THEN** the system restores their entered values and permits them to change those values before continuing

#### Scenario: Add a destination step
- **WHEN** staff select a destination on the Destinations step
- **THEN** that destination's step becomes part of the workflow in the destination order

#### Scenario: Remove a destination step
- **WHEN** staff clear a destination that had been selected
- **THEN** that destination's step is removed from the workflow and its values are not submitted

#### Scenario: Require an accreditation destination with MTU
- **WHEN** staff select MTU on the Destinations step without also selecting Fire or KBEMS
- **THEN** the system blocks advancement and identifies that MTU requires Fire or KBEMS

#### Scenario: Offer no FEMA destination
- **WHEN** staff view the Destinations step
- **THEN** FEMA is not offered as a selectable destination

#### Scenario: Select the host agency
- **WHEN** staff reach the class-and-schedule step
- **THEN** they can select an active agency or add a new one inline before continuing

#### Scenario: Select multiple delivery methods
- **WHEN** staff select Classroom and Hands-On on the class-and-schedule step
- **THEN** both delivery methods are retained and submitted as the class delivery set

#### Scenario: Require a training site
- **WHEN** staff leave the training site unset and choose Next
- **THEN** the system stays on the class-and-schedule step and identifies the missing training site

#### Scenario: Add additional instructors
- **WHEN** staff add instructors beyond the lead and assistant on the class-and-schedule step
- **THEN** the additional instructors are retained and carried into the reviewed class

### Requirement: Final review creates an open class

The system SHALL show a concise summary of the class name, site, scheduled details, delivery methods, host agency, lead instructor, assistant instructor when present, additional instructors when present, the signer of the Fire roster when Fire is selected, the certificate signer when KBEMS is selected, and reporting destinations before submission. A successful Create action SHALL create one open class with its initial scheduled session, host agency, reporting selections, assigned lead instructor, assigned assistant instructor when one was chosen, and assigned additional instructors when any were chosen, ready to accept student sign-in.

#### Scenario: Create and open from the review step
- **WHEN** authorized staff submit a valid reviewed wizard
- **THEN** the system creates the class already open, with its session, host agency, reporting selections, lead instructor, any chosen assistant instructor, and any chosen additional instructors

#### Scenario: Show the assistant instructor in the review summary
- **WHEN** an assistant instructor was chosen during class creation
- **THEN** the review summary presents the assistant instructor alongside the lead instructor

#### Scenario: Show additional instructors in the review summary
- **WHEN** additional instructors were chosen during class creation
- **THEN** the review summary presents them separately from the assistant instructor

#### Scenario: Reject incomplete review submission
- **WHEN** staff submit the review step with invalid or missing required information
- **THEN** the system creates no class and identifies the information that requires correction

#### Scenario: Review multiple delivery methods
- **WHEN** the class uses more than one delivery method
- **THEN** the review summary lists every selected delivery method

### Requirement: Wizard layout stays within the viewport on narrow screens
The system SHALL keep the class creation wizard within the width of its container at narrow mobile viewports and SHALL NOT allow control content, including long course, site, or instructor option labels, to widen the page beyond the viewport. The wizard's step-advance and final-submit controls SHALL remain pointer-reachable while the wizard is displayed on a narrow mobile viewport.

#### Scenario: Long option labels do not widen the page
- **WHEN** a selected or listed course, training site, or instructor has a long name and staff open the wizard on a narrow mobile viewport
- **THEN** the page does not scroll horizontally and the wizard content stays within the viewport width

#### Scenario: Step advance remains pointer-operable
- **WHEN** staff complete the required inputs of a step on a narrow mobile viewport and activate the Next control with a pointer
- **THEN** the wizard advances to the next step

#### Scenario: Final submission remains pointer-operable
- **WHEN** staff reach the review step on a narrow mobile viewport and activate the create control with a pointer
- **THEN** the reviewed class is submitted

### Requirement: KBEMS destination step captures course objectives
When KBEMS is a selected destination, the system SHALL provide a KBEMS step that captures the course description or objectives used on the KBEMS-E16 roster.

#### Scenario: Enter KBEMS course objectives
- **WHEN** KBEMS is selected and staff complete the KBEMS step
- **THEN** the system retains the course description or objectives for the KBEMS roster

#### Scenario: KBEMS step absent when not selected
- **WHEN** KBEMS is not a selected destination
- **THEN** the workflow does not present a KBEMS step

### Requirement: MTU destination step captures usage
When MTU is a selected destination, the system SHALL provide an MTU step that captures equipment used, mileage, and used supplies as free text.

#### Scenario: Enter MTU usage
- **WHEN** MTU is selected and staff complete the MTU step
- **THEN** the system retains the entered equipment used, mileage, and used supplies for the class

#### Scenario: MTU step absent when not selected
- **WHEN** MTU is not a selected destination
- **THEN** the workflow does not present an MTU step

### Requirement: Fire destination step collects subject rows
When Fire is a selected destination, the system SHALL provide a Fire step that collects up to two subject rows. Each subject row SHALL capture a Category from the searchable Fire training-category catalog, a Class Name, a Curriculum from the searchable approved-curricula catalog, a free-text Lesson Plan, and a credited duration. Selecting a Fire category SHALL pre-fill the Class Name, and staff SHALL be able to overwrite the Class Name manually. The first subject SHALL start at the class start; the second subject SHALL start at the first subject's end.

#### Scenario: Select a Fire category
- **WHEN** staff choose a Fire category on a Fire subject row
- **THEN** the system pre-fills the Class Name from the category's title and keeps it editable

#### Scenario: Only Fire categories are offered
- **WHEN** staff open the Category picker on a Fire subject row
- **THEN** the picker offers only Fire categories and no EMS categories

#### Scenario: Override the class name
- **WHEN** staff edit a pre-filled Class Name
- **THEN** the system keeps the typed Class Name while retaining the selected category

#### Scenario: Add a second subject
- **WHEN** staff add a second Fire subject row
- **THEN** the system collects its category, class name, curriculum, lesson plan, and duration independently of the first

#### Scenario: Limit to two subjects
- **WHEN** two Fire subject rows already exist
- **THEN** the system does not offer a third subject row

#### Scenario: Require the subject essentials
- **WHEN** staff try to leave the Fire step with a subject row that has no category or class name
- **THEN** the system blocks the step and identifies the missing field

#### Scenario: Capture each subject duration
- **WHEN** staff enter a 1.5-hour first subject and a 0.5-hour second subject
- **THEN** the step retains both durations and derives the second subject's start from the first subject's end

### Requirement: KBEMS destination step collects EMS course details

When KBEMS is a selected destination, the system SHALL require a Category from the searchable EMS training-category catalog, the EMS course name, a Course type from a selectable set, and the course description or objectives on the KBEMS step. Selecting an EMS category SHALL pre-fill the EMS course name, and staff SHALL be able to overwrite it manually; the selected EMS category SHALL be retained on the class as its structured category. When both Fire and KBEMS are selected, the system SHALL pre-fill the EMS category from the first Fire subject's mapped category, and staff SHALL be able to overwrite it. It SHALL offer a Course number for every course type. For an Initial certification class the Course number SHALL be required and SHALL be expected in the format `<TEI>-<YY>-<CC>-<T>`, where TEI is the configured initial-certification TEI number, YY is a two-digit year, CC is a two-digit Class ID, and T is one of `R`, `B`, `A`, or `P`; the system SHALL match the format case-insensitively and store the value uppercase. For an Initial certification class the system SHALL offer the five most recently used initial-certification numbers for selection and SHALL let staff type a new number; a non-empty value whose shape does not match SHALL raise a warning that the instructor acknowledges, and the step SHALL advance only after acknowledgement and SHALL NOT block on the number's shape. For every other course type the Course number SHALL remain an optional field shown with muted styling that stays editable. When both Fire and KBEMS are selected and the course type is not Initial certification, the system SHALL pre-fill the Course number from the first Fire subject's training code, and staff SHALL be able to overwrite the pre-filled value; for Initial certification the system SHALL NOT pre-fill the Course number from the Fire training code.

#### Scenario: Select an EMS category
- **WHEN** staff choose an EMS category on the KBEMS step
- **THEN** the system pre-fills the EMS course name from the category and keeps it editable, and retains the category as the class's category

#### Scenario: Override the EMS course name
- **WHEN** staff edit a pre-filled EMS course name
- **THEN** the system keeps the typed name while retaining the selected EMS category

#### Scenario: Only EMS categories are offered
- **WHEN** staff open the Category picker on the KBEMS step
- **THEN** the picker offers only EMS categories and no Fire categories

#### Scenario: Require the EMS category
- **WHEN** staff try to leave the KBEMS step without choosing an EMS category
- **THEN** the system blocks the step and identifies the missing category

#### Scenario: Pre-fill the EMS category for a dual Fire and EMS class
- **WHEN** Fire and KBEMS are both selected and the first Fire subject's category has a mapped EMS category
- **THEN** the KBEMS step pre-fills that mapped EMS category while leaving it editable

#### Scenario: Enter the EMS course name
- **WHEN** staff enter the EMS course name on the KBEMS step
- **THEN** the system retains the course name for the class name and the certificate

#### Scenario: Select a course type
- **WHEN** KBEMS is selected and staff choose a course type
- **THEN** the system retains the course type for the class

#### Scenario: Enter a course number
- **WHEN** staff enter a course number in the expected format for an initial-certification class
- **THEN** the system retains the normalized course number for the class

#### Scenario: Leave the course number optional
- **WHEN** staff choose Continuing education or Refresher and leave the course number unset
- **THEN** the system advances without a course number and the certificate later leaves that field blank

#### Scenario: Require the EMS course name
- **WHEN** staff try to leave the KBEMS step without an EMS course name
- **THEN** the system blocks the step and identifies the missing course name

#### Scenario: Require a course type
- **WHEN** staff try to leave the KBEMS step without choosing a course type
- **THEN** the system blocks the step and identifies the missing course type

#### Scenario: Require the course description
- **WHEN** staff try to leave the KBEMS step without a course description or objectives
- **THEN** the system blocks the step and identifies the missing description

#### Scenario: Require a course number for initial certification
- **WHEN** staff choose Initial certification and try to leave the KBEMS step without a course number
- **THEN** the system blocks the step and identifies the missing course number

#### Scenario: Warn about a malformed initial-certification course number
- **WHEN** staff enter a non-empty course number that does not match the expected format for an Initial certification class and try to leave the KBEMS step
- **THEN** the system shows a warning and advances only after the instructor acknowledges it

#### Scenario: Accept a correctly formatted initial-certification course number without warning
- **WHEN** staff enter a course number matching the expected format for an Initial certification class
- **THEN** the system advances without a warning

#### Scenario: Normalize the course number
- **WHEN** staff enter an initial-certification course number using lowercase letters
- **THEN** the system stores the number uppercase

#### Scenario: Use the configured TEI as the expected prefix
- **WHEN** an administrator has configured a TEI number
- **THEN** the expected initial-certification format uses that TEI number as its prefix

#### Scenario: Offer recently used initial-certification numbers
- **WHEN** staff edit the course number for an Initial certification class
- **THEN** the system offers up to five of the most recently used initial-certification numbers for selection

#### Scenario: Offer the course number for other course types
- **WHEN** staff choose Continuing education or Refresher
- **THEN** the KBEMS step offers the course number as an optional field with muted styling that staff can still edit

#### Scenario: Pre-fill the course number for a dual Fire and EMS class
- **WHEN** Fire and KBEMS are both selected on the Destinations step and the course type is Continuing education or Refresher
- **THEN** the KBEMS step pre-fills the course number from the first Fire subject's training code

#### Scenario: Suppress the pre-fill for initial certification
- **WHEN** Fire and KBEMS are both selected and the course type is Initial certification
- **THEN** the KBEMS step does not pre-fill the course number from the Fire subject's training code

#### Scenario: Overwrite a pre-filled course number
- **WHEN** staff change a pre-filled course number on the KBEMS step
- **THEN** the system retains the typed value for the class

### Requirement: Fire subject chapter and typed book

When Fire is a selected destination, each subject row SHALL capture a Chapter in addition to its category, class name, curriculum, and lesson plan. The row SHALL offer the selected curriculum's catalog chapters and SHALL accept a typed chapter. The row SHALL let staff enter a book that is not in the approved catalog as a free-text curriculum name. A chapter SHALL be required only when the selected curriculum has catalog chapters.

#### Scenario: Offer catalog chapters on the Fire step
- **WHEN** staff select an approved curriculum that has catalog chapters on a Fire subject row
- **THEN** the row offers those chapters for selection

#### Scenario: Accept a typed chapter
- **WHEN** staff type a chapter on a Fire subject row
- **THEN** the step retains the typed chapter

#### Scenario: Require a chapter for a book with chapters
- **WHEN** staff leave the chapter empty for a curriculum that has catalog chapters and try to advance
- **THEN** the system blocks the step and identifies the missing chapter

#### Scenario: Allow an optional chapter otherwise
- **WHEN** the selected curriculum has no catalog chapters or is a typed book
- **THEN** the step advances without a chapter

#### Scenario: Enter a book outside the catalog
- **WHEN** staff type a book that is not in the approved catalog
- **THEN** the row retains the typed book name

### Requirement: Advancing a step identifies missing required inputs

When staff choose to advance from a wizard step, the system SHALL advance only when the step's required inputs are present; otherwise it SHALL keep staff on the step and identify each missing required input rather than silently preventing advancement.

#### Scenario: Block an incomplete step with identification
- **WHEN** staff choose Next with required inputs missing on the current step
- **THEN** the system stays on the step, highlights the missing required inputs, and does not advance

#### Scenario: Advance a complete step
- **WHEN** all required inputs for the current step are present and staff choose Next
- **THEN** the system advances to the next step

### Requirement: Filtering a search control selects the first match

When staff type into a wizard search control's filter, the system SHALL select the first matching option so the control reflects the filter, and SHALL keep the current selection when the filter matches nothing.

#### Scenario: Select the first match
- **WHEN** staff type a filter that matches one or more options
- **THEN** the control selects the first matching option

#### Scenario: Keep the selection when nothing matches
- **WHEN** staff type a filter that matches no options
- **THEN** the control keeps its current selection

#### Scenario: Leave the selection unchanged when the filter is cleared
- **WHEN** staff clear the filter
- **THEN** the control's selection is unchanged

### Requirement: Searchable catalog controls offer recently used options first

For the wizard's searchable catalog controls, the system SHALL present the options the current staff member has used most recently in a "Recently used" group before the full catalog, so common choices are reachable without scrolling the entire list. The full-catalog group SHALL also include the recently used options.

#### Scenario: Offer recent curricula
- **WHEN** a staff member opens the Curriculum control after creating or instructing classes that used approved curricula
- **THEN** those curricula appear in a "Recently used" group before the full curriculum list

#### Scenario: Offer recent sites
- **WHEN** a staff member opens the Training site control
- **THEN** their recently used sites appear in a "Recently used" group before the full site list

#### Scenario: Omit the group with no history
- **WHEN** a staff member has no recent classes
- **THEN** the control offers the full catalog without a "Recently used" group

#### Scenario: Ignore curricula outside the catalog
- **WHEN** a recent class recorded a typed curriculum that is not in the approved catalog
- **THEN** that value does not appear in the "Recently used" group

### Requirement: The Fire subject curriculum is an either/or choice

The system SHALL present the approved-curricula selection and the not-listed free-text name as a single either/or control, where choosing an approved curriculum clears any typed name and choosing the not-listed option clears any approved selection and reveals the free-text name.

#### Scenario: Choose the not-listed option
- **WHEN** staff choose the not-listed option
- **THEN** a free-text curriculum name field is revealed and any approved selection is cleared

#### Scenario: Choose an approved curriculum
- **WHEN** staff choose an approved curriculum
- **THEN** any typed curriculum name is cleared and the free-text name field is hidden

### Requirement: Class name comes from the destination
The system SHALL set the class name from the first Fire subject's class name when Fire is selected, and from the EMS course name when KBEMS is selected.

#### Scenario: Name a Fire class
- **WHEN** Fire is selected and staff enter a class name on the first Fire subject row
- **THEN** the class name is that first subject's class name

#### Scenario: Name an EMS class
- **WHEN** KBEMS is selected and staff enter the EMS course name
- **THEN** the class name is the EMS course name

### Requirement: Class duration defaults to two hours
Each subject duration SHALL default to two hours and SHALL be chosen through a single duration selection that offers every 15-minute value from 30 minutes through 16 hours. The selection SHALL present each option as hours and minutes (for example, 2h 30m). The step SHALL submit each selected duration as decimal hours. The class scheduled total SHALL be the sum of the subject durations.

#### Scenario: Default the scheduled duration
- **WHEN** staff reach a subject duration field
- **THEN** the duration is two hours unless staff change it

#### Scenario: Choose a combined duration
- **WHEN** staff select 2h 30m from a subject's duration selection
- **THEN** that subject retains 2.5 hours and submits that value

#### Scenario: Enter a quarter-hour duration
- **WHEN** staff set a subject's duration to two hours and fifteen minutes
- **THEN** the duration is retained as 2.25 hours and submitted with the class

#### Scenario: Offer only the supported duration range
- **WHEN** staff open a duration selection
- **THEN** the shortest option is 30m and the longest is 16h, at 15-minute steps

#### Scenario: Show the summed class total
- **WHEN** staff enter a 1.5-hour first subject and a 0.5-hour second subject
- **THEN** the review shows a 2.0-hour class total

### Requirement: Inline site and agency creation captures details

When staff add a training site or host agency during class setup, the system SHALL present a form that captures the destination's full details rather than only its name. The name SHALL be required and every other field SHALL be optional. On success the system SHALL select the created or reused record without leaving the workflow.

#### Scenario: Add a site with details
- **WHEN** staff add a training site during class setup
- **THEN** the system presents a form for the site's name and address, and on submit selects the site

#### Scenario: Add an agency with details
- **WHEN** staff add a host agency during class setup
- **THEN** the system presents a form for the agency's name, address, contact, training coordinator, and service tags, and on submit selects the agency

#### Scenario: Details are optional
- **WHEN** staff submit the inline site or agency form with only a name
- **THEN** the system creates or reuses the record and selects it

### Requirement: Searchable catalog controls expose unambiguous accessible names
The system SHALL give the filter input and the value input of each searchable catalog control distinct accessible names, so that a query for the value control by name resolves to exactly one element. The value control's accessible name SHALL NOT contain a required-marker glyph; required state SHALL instead be exposed to assistive technology through the control's required state (`aria-required` or the native `required` attribute).

#### Scenario: Filter and value controls are distinguishable by name
- **WHEN** a searchable catalog control renders its filter input and its value input
- **THEN** the two expose different accessible names, and a name-based query for the value control matches only that control

#### Scenario: Required state is not carried in the accessible name
- **WHEN** a searchable catalog control's value is required
- **THEN** the value control's accessible name contains no required-marker glyph and the control is exposed as required to assistive technology

#### Scenario: Filtering still auto-selects the first match
- **WHEN** staff type into a searchable catalog control's filter
- **THEN** the value control still selects the first matching option, and keeps its current selection when the filter matches nothing

### Requirement: The class-and-schedule step captures an optional assistant instructor

The class-and-schedule step SHALL present an optional assistant instructor picker beside the lead instructor picker, offering the same active-staff list. It SHALL allow the assistant to be left unset and SHALL NOT accept the current lead instructor as the assistant. It SHALL also let staff add any number of additional instructors from the same active-staff list; additional instructors SHALL NOT be the lead or assistant.

#### Scenario: Select an assistant instructor
- **WHEN** staff choose an active staff member other than the lead as the assistant instructor on the class-and-schedule step
- **THEN** the assistant instructor is carried into the reviewed class

#### Scenario: Leave the assistant unset
- **WHEN** staff complete the class-and-schedule step without choosing an assistant instructor
- **THEN** the class is created with a lead instructor and no assistant instructor

#### Scenario: Reject the lead as the assistant
- **WHEN** staff choose the current lead instructor as the assistant instructor
- **THEN** the step does not accept the selection and keeps the two roles distinct

#### Scenario: Add an additional instructor
- **WHEN** staff add an active staff member other than the lead and assistant as an additional instructor
- **THEN** that instructor is carried into the reviewed class as an additional instructor

#### Scenario: Reject a role conflict
- **WHEN** staff choose the lead or assistant as an additional instructor
- **THEN** the step does not accept the selection and keeps the roles distinct

### Requirement: New classes preselect the default site and agency

When the class creation wizard opens, the system SHALL preselect the current default training site, the current default host agency, or both. The system SHALL leave a field blank when its default is unset and SHALL NOT substitute a recent or otherwise inferred value. Staff SHALL be able to change either preselected value before creating the class.

#### Scenario: Preselect both defaults
- **WHEN** a default training site and a default host agency are configured and staff open the class creation wizard
- **THEN** the training site and host agency fields start with those defaults selected

#### Scenario: Preselect only the configured default
- **WHEN** only one of the two defaults is configured and staff open the class creation wizard
- **THEN** the configured field starts with its default selected and the other field starts blank

#### Scenario: Preselect nothing when no defaults are configured
- **WHEN** neither default is configured and staff open the class creation wizard
- **THEN** the training site and host agency fields start blank

#### Scenario: Change a preselected default
- **WHEN** staff change a field that was preselected from a default
- **THEN** the changed value is used for the class and the default setting is not modified

### Requirement: One class start drives the subject schedule
The class-and-schedule step SHALL collect one class start time. Each subject's start and end SHALL be derived sequentially from that start and the subject durations. The workflow SHALL NOT collect independent subject start times and SHALL NOT allow a gap between subjects.

#### Scenario: Derive dual-subject times
- **WHEN** staff enter an 11:00 class start with a 1.5-hour first subject and a 0.5-hour second subject
- **THEN** the review shows the first subject from 11:00 to 12:30 and the second from 12:30 to 13:00

#### Scenario: Do not offer a subject start time
- **WHEN** staff configure a subject row
- **THEN** the workflow does not offer an independent start time for that subject

#### Scenario: Show the derived total before creation
- **WHEN** staff reach the review step
- **THEN** the review shows the class start and the summed duration of all subjects

### Requirement: Fire lesson plan seeds from a catalog chapter

The system SHALL fill an empty Fire subject lesson plan with the selected catalog chapter's title and SHALL preserve manually entered text. If the value still equals the previous chapter's title, the system SHALL replace it when the chapter changes and clear it when the chapter or curriculum is cleared. A typed chapter SHALL NOT seed the lesson plan.

#### Scenario: Select a catalog chapter with an empty lesson plan

- **WHEN** staff select a catalog chapter on a Fire subject row whose lesson plan is empty
- **THEN** the lesson plan is filled with that chapter's title

#### Scenario: Preserve a manually entered lesson plan

- **WHEN** staff have typed a lesson plan and then select a catalog chapter
- **THEN** the typed lesson plan is preserved

#### Scenario: Replace an auto-filled lesson plan

- **WHEN** the lesson plan still equals the previous chapter's title and staff select another catalog chapter
- **THEN** the lesson plan is replaced with the new chapter's title

#### Scenario: Clear an auto-filled lesson plan

- **WHEN** the lesson plan still equals the chapter title and staff clear the chapter or change the curriculum
- **THEN** the lesson plan is cleared

#### Scenario: Do not seed from a typed chapter

- **WHEN** staff choose `Not listed` and type a chapter
- **THEN** the lesson plan is not filled from the typed chapter

### Requirement: Fire lesson plan field is compact

The Fire subject lesson plan SHALL be presented in a single-line text area.

#### Scenario: Present a compact lesson plan field

- **WHEN** staff view a Fire subject row
- **THEN** the lesson plan is a single-line text area

### Requirement: KBEMS objectives field is compact

The KBEMS course description or objectives SHALL be presented in a compact two-line text area and SHALL retain the full entered value without a hard character limit or counter.

#### Scenario: Present a compact objectives field

- **WHEN** staff view the KBEMS step
- **THEN** the course description or objectives field is a two-line text area

#### Scenario: Retain the entered objectives

- **WHEN** staff enter course objectives and continue
- **THEN** the system retains the full value for the class

### Requirement: Initial-certification program step

When KBEMS is selected and the course type is Initial certification, the KBEMS step SHALL offer the fixed EMR, EMT-B, and AEMT programs. Selecting a program SHALL set its category, course name, and program hours. The class-and-schedule step SHALL use the program start date and program hours instead of a one-day scheduled duration.

#### Scenario: Select an initial-certification program

- **WHEN** staff choose Initial certification on the KBEMS step
- **THEN** the system offers EMR, EMT-B, and AEMT with their fixed hours

#### Scenario: Autofill the KBEMS details

- **WHEN** staff select an initial-certification program
- **THEN** the EMS category and EMS course name are set from that program

#### Scenario: Use program hours in the schedule

- **WHEN** staff reach the class-and-schedule step for an initial-certification program
- **THEN** the class total is the program hours and no separate duration is required

#### Scenario: Block a Fire combination

- **WHEN** Fire is selected together with an initial-certification program
- **THEN** the system blocks advancement and explains that the program is KBEMS-only

### Requirement: Fire classes require a fire-qualified lead

Before a class with the Fire reporting system is created, the system SHALL require the lead instructor to be a fire instructor: a staff member with both a valid FFN (`0000-0000`) and a Fire Instructor certification level (1, 2, or 3). A fire-qualified assistant or additional instructor SHALL NOT satisfy this requirement. When the lead is not a fire instructor, the system SHALL block creation and identify the missing requirement.

#### Scenario: Allow a Fire class whose lead is a fire instructor
- **WHEN** staff submit a Fire class whose lead instructor is a fire instructor
- **THEN** the system creates the class

#### Scenario: Block a Fire class whose lead is not a fire instructor
- **WHEN** staff submit a Fire class whose lead is not a fire instructor, even when an assistant or additional instructor is fire-qualified
- **THEN** the system blocks creation and identifies that the lead must be a fire instructor

### Requirement: The review summary identifies the lead as the sole signer

The review step SHALL identify the class lead as the Fire roster signer for a Fire class and as the completion-certificate signer when KBEMS is a destination. It SHALL NOT identify a separate Fire signer or an assistant as a signer. Additional instructors SHALL be identified as team members without signing authority.

#### Scenario: Show the Fire roster signer
- **WHEN** a Fire class is reviewed
- **THEN** the review summary identifies the class lead as the Fire roster signer

#### Scenario: Show the certificate signer
- **WHEN** a class reports to KBEMS
- **THEN** the review summary identifies the class lead as the certificate signer

#### Scenario: Do not imply assistant signing authority
- **WHEN** an assistant or additional instructor is present
- **THEN** the review summary does not identify that instructor as a document signer

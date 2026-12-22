# Staff Edit Form State Specification

## Purpose

Keep staff edit-form dropdowns trustworthy by preserving their intended selections through saves and validation failures, without requiring a page refresh.

## Requirements

### Requirement: Successful edits display saved dropdown selections

Staff edit forms that remain open after saving SHALL display their saved dropdown selections when saving completes, without requiring a refresh. They SHALL NOT replace a saved selection with the first option or an earlier default.

#### Scenario: Change the external certification issuer
- **WHEN** staff change a training category's External certification from No external certification to NAEMT and successfully save
- **THEN** the open form displays NAEMT immediately after saving
- **AND** refreshing the page still displays NAEMT

#### Scenario: Switch between nonempty issuers
- **WHEN** staff change External certification from AHA to Other and successfully save
- **THEN** the open form displays Other rather than AHA or No external certification
- **AND** refreshing the page still displays Other

#### Scenario: Clear an existing issuer
- **WHEN** staff change External certification from an issuer to No external certification and successfully save
- **THEN** the open form displays No external certification
- **AND** refreshing the page confirms the issuer remains cleared

#### Scenario: Save another staff edit dropdown
- **WHEN** staff change an available dropdown selection in another staff edit form and successfully save while the form remains open
- **THEN** the displayed selection matches the saved value without refresh

### Requirement: Validation failures preserve dropdown drafts

When a staff edit submission is rejected by server-side validation, the open form SHALL retain the submitted dropdown selections and display the validation error. It SHALL NOT substitute the first option or the previously saved selection, and the rejected submission SHALL NOT change stored dropdown values.

#### Scenario: Correct a rejected training category edit
- **WHEN** staff select NAEMT for External certification and submit an edit rejected by server-side validation
- **THEN** NAEMT remains selected alongside the validation error
- **AND** the previously saved issuer remains unchanged in storage
- **AND** correcting the invalid field and successfully resubmitting saves NAEMT without requiring reselection

### Requirement: Repeated saves do not introduce dropdown changes

Saving a staff edit form again without changing its dropdown selections SHALL preserve those selections in both the form and stored record. A post-save reset SHALL NOT introduce an unintended change into a later submission.

#### Scenario: Save the same issuer twice
- **WHEN** staff successfully save External certification as NAEMT and save the same form again without changing any fields
- **THEN** both the live form and the record after refresh still show NAEMT

### Requirement: Dropdown interactions remain intentional

Staff edit forms SHALL continue to apply intentional dependent-dropdown rules and SHALL NOT treat saving or validation failure alone as a user selection change.

#### Scenario: Preserve a cross-kind mapping on save
- **WHEN** staff save a training category without changing Category type or Maps to
- **THEN** those selections remain unchanged in the open form and saved record

#### Scenario: Changing kind intentionally clears the mapping
- **WHEN** staff change a training category's Category type
- **THEN** Maps to is cleared and offers only categories of the opposite kind
- **AND** a subsequent save does not restore the incompatible prior mapping

### Requirement: Successful edits display saved text values

Staff edit forms that remain open after saving SHALL display their saved text values when saving completes, without requiring a refresh. Text inputs and textareas SHALL NOT revert to their pre-save value after a successful save.

#### Scenario: Change a text field and save
- **WHEN** staff change a training category's Title and successfully save
- **THEN** the open form displays the new Title immediately
- **AND** refreshing the page still displays the new Title

#### Scenario: Clear a text field and save
- **WHEN** staff clear an optional text field and successfully save
- **THEN** the open form displays the field as empty
- **AND** refreshing the page confirms it remains empty

#### Scenario: Save another staff edit text field
- **WHEN** staff change a text field in another staff edit form and successfully save while the form remains open
- **THEN** the displayed value matches the saved value without refresh

### Requirement: Successful edits display saved checkbox state

Staff edit forms that remain open after saving SHALL display the saved state of their checkboxes when saving completes, without requiring a refresh.

#### Scenario: Check a box and save
- **WHEN** staff mark a training category as pinned and successfully save
- **THEN** the checkbox remains checked in the open form
- **AND** refreshing the page shows it still checked

#### Scenario: Uncheck a box and save
- **WHEN** staff clear the pinned mark and successfully save
- **THEN** the checkbox remains unchecked in the open form
- **AND** refreshing the page shows it still unchecked

### Requirement: Validation failures preserve text and checkbox drafts

When a staff edit submission is rejected by server-side validation, the open form SHALL retain the submitted text and checkbox values alongside the error, and the rejected submission SHALL NOT change stored values.

#### Scenario: Correct a rejected edit without retyping
- **WHEN** staff change a Title and pin state, then submit an edit rejected by server-side validation
- **THEN** the typed Title and checkbox state remain displayed with the error
- **AND** the stored record is unchanged
- **AND** correcting the invalid field and saving again stores the retained values

### Requirement: Repeated saves do not reintroduce old field values

Saving a staff edit form again without changing any field SHALL preserve the values shown in the form and in the stored record. A post-save reset SHALL NOT cause an earlier value to be submitted again.

#### Scenario: Save the same edit twice
- **WHEN** staff save a changed Title and pin state, then save the same form again without editing anything
- **THEN** both the live form and the record after refresh show the changed values

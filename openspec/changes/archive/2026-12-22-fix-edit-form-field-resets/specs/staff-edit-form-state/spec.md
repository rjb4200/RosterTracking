# Spec Delta

## ADDED Requirements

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

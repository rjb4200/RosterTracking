# completion-certificates Specification

## Purpose
Produce the per-participant course-completion certificate that KBEMS requires as proof of completion for a continuing-education class, from the same immutable revision facts used for official rosters.

## Requirements

### Requirement: Certificates are generated from finalized revision facts
The system SHALL generate a completion certificate only from a finalized roster revision and SHALL use that revision's participant, class, instructor, and course facts rather than mutable current records.

#### Scenario: Generate a certificate
- **WHEN** authorized staff generate a certificate for a finalized revision
- **THEN** the certificate contains the participant, class, instructor, and course facts preserved by that revision

#### Scenario: Block a non-finalized source
- **WHEN** staff attempt to generate a certificate for a class without a finalized revision
- **THEN** the system rejects the request without returning a certificate

### Requirement: One certificate per participant

The system SHALL generate exactly one completion certificate for each active instructor-so-far roster entry in a KBEMS class, including hidden entries whose `include_in_total` is false, except an attendance explicitly excluded from the certificate during initial-certification finalization.

#### Scenario: Generate for every participant

- **WHEN** completion certificates are requested for a finalized class
- **THEN** every active attendance that is not certificate-excluded receives one certificate

#### Scenario: Exclude removed attendance

- **WHEN** an attendance was removed before finalization
- **THEN** it receives no certificate

#### Scenario: Exclude a certificate-disposition participant

- **WHEN** an active attendance has an Exclude certificate disposition
- **THEN** it remains on the roster and transcript but receives no certificate

### Requirement: Certificate content

Each certificate SHALL show the participant name, the class hours, the course type, the course number, the course-completion date, and the instructor name, and SHALL render the course type and the class name on the signature line, dropping the course type when a long class name does not fit. The certificate SHALL render the class lead's typed-name electronic signature derived from the revision's `roster` attestation. The certificate SHALL be generated only when the revision has a `roster` attestation, except for a legacy revision that predates attestations, where the documented blank-signature fallback applies.

#### Scenario: Populate certificate fields
- **WHEN** a certificate is generated
- **THEN** the participant name, class hours, course type, course number, completion date, and signing instructor name are populated

#### Scenario: Omit a missing optional value
- **WHEN** the class has no course number
- **THEN** the certificate leaves that field blank rather than printing a placeholder

#### Scenario: Compose the signature line from the type and class name
- **WHEN** a certificate is generated for a class with a course type and a class name
- **THEN** the signature line shows the course type and the class name

#### Scenario: Drop the type for a long class name
- **WHEN** a class name is too long to fit the signature line together with the course type
- **THEN** the signature line shows only the class name

#### Scenario: Render the electronic signature
- **WHEN** a certificate is generated from a revision with a `roster` attestation
- **THEN** the instructor signature area shows the attesting lead's typed name

#### Scenario: Refuse to generate without a roster attestation
- **WHEN** a new revision has no `roster` attestation
- **THEN** the system does not generate the certificate

#### Scenario: Leave the signature blank without an attestation
- **WHEN** a legacy revision predates attestations and has no recorded signature
- **THEN** the certificate keeps the documented blank-signature fallback

### Requirement: Certificate generation is controlled and audited
The system SHALL allow an assigned instructor to generate certificates only for a finalized class to which they are assigned, and Training Majors and Administrators to generate them for any finalized class. The system SHALL record the actor, the revision, the participant, and whether the certificate was electronically signed, and SHALL not retain generated certificate bytes.

#### Scenario: Permit an assigned instructor
- **WHEN** an instructor generates certificates for a finalized class to which they are assigned
- **THEN** the system permits the request

#### Scenario: Deny an unrelated instructor
- **WHEN** an instructor generates certificates for a finalized class to which they are not assigned
- **THEN** the system denies access without disclosing certificate content

#### Scenario: Record the signature source
- **WHEN** a certificate is generated
- **THEN** the system records an audit event noting the actor, the participant, and whether the signature was rendered from the revision's attestation

#### Scenario: Do not retain generated bytes
- **WHEN** the same certificate is requested again
- **THEN** the system regenerates it from the revision without retaining the earlier copy

### Requirement: The admin batch pairs a student list with certificates

The system SHALL produce, for a finalized EMS class, one PDF packet that begins with the KBEMS-E16 roster pages, followed by one certificate page per active participant, and ends with a generated cover page listing the class and each active participant's name, represented agency, and credited hours. The roster and cover SHALL include every active participant exactly once across their pages. The cover page SHALL state the class's scheduled hours in its header together with the class, completion date, and participant count, and SHALL render the same class-hours value the certificate pages carry. The cover page SHALL paginate rather than omit participants. The cover page SHALL be generated by the system and SHALL NOT reproduce a retired state form other than the approved KBEMS-E16 roster.

#### Scenario: Produce the batch
- **WHEN** authorized staff request the certificate packet for a finalized EMS class
- **THEN** the PDF begins with the E16 roster pages, continues with one certificate page per active participant, and ends with the cover page

#### Scenario: List every active participant
- **WHEN** a finalized revision has several active participants
- **THEN** the E16 roster and the cover each list every active participant, and the packet contains a certificate for each

#### Scenario: Exclude a removed participant
- **WHEN** a participant's attendance was removed before finalization
- **THEN** the roster, cover, and certificates omit that participant

#### Scenario: State the class hours in the cover header
- **WHEN** authorized staff request the certificate packet for a finalized class
- **THEN** the cover header states the class's scheduled hours alongside the class, completion date, and participant count

#### Scenario: Match the certificates when participant credits differ
- **WHEN** a class's participants are credited hours that differ from the class's scheduled hours
- **THEN** the cover header states the class's scheduled hours, matching the certificates, while each participant's row keeps that participant's credited hours

#### Scenario: Paginate a large cover
- **WHEN** a finalized revision has more participants than one cover page supports
- **THEN** the cover spans as many pages as needed and lists every participant exactly once

### Requirement: Certificates are delivered to each participant at finalization
When a finalized EMS class's revision has the internal-certificate flag on, the system SHALL send each active participant their own certificate as a PDF attachment from `noreply@winchesterfireems.com` to the email captured in the finalization revision, and SHALL record each delivery. When the flag is off, the system SHALL NOT send the automatic certificate. Delivery SHALL NOT block or roll back finalization.

#### Scenario: Email each participant
- **WHEN** a finalized EMS revision with the internal-certificate flag on has several active participants
- **THEN** the system sends each participant their own certificate to that participant's captured email

#### Scenario: Do not email a removed participant
- **WHEN** a participant's attendance was removed before finalization
- **THEN** no certificate email is sent to that participant

#### Scenario: Do not email a non-EMS class
- **WHEN** a finalized class did not report to KBEMS
- **THEN** the system does not send certificate emails

#### Scenario: Skip automatic certificates when the flag is off
- **WHEN** a finalized EMS revision has the internal-certificate flag off
- **THEN** the system does not send the automatic certificate batch

#### Scenario: Finalization survives a delivery failure
- **WHEN** a certificate email cannot be delivered
- **THEN** the finalization still succeeds and the failed delivery is recorded

### Requirement: Unchanged certificates are not re-sent

The system SHALL NOT send a participant a certificate email when the certificate and email values that would be produced are unchanged from the participant's last successfully delivered certificate, ignoring the template version. The system SHALL send again when any certificate or email value changes, including the name or role of any assigned instructor.

#### Scenario: Suppress an unchanged resend
- **WHEN** a finalized class is reopened and finalized again and a participant's certificate and email values are unchanged
- **THEN** the system does not send that participant another certificate email

#### Scenario: Send after a change
- **WHEN** a class name, credited hours, course type, course number, completion date, lead instructor, or participant name changes and the class is finalized again
- **THEN** the system sends the affected participant a new certificate email

#### Scenario: Send after an additional instructor changes
- **WHEN** an assistant or additional instructor is added, removed, or renamed on a reopened class and the class is finalized again
- **THEN** the system sends the affected participant a new certificate email

### Requirement: Staff can resend a participant's certificate
The system SHALL let authorized staff resend an individual participant's certificate, optionally to an operator-supplied email address, without changing the stored participant profile. The system SHALL record the actor and the recipient for each resend.

#### Scenario: Resend to the captured address
- **WHEN** authorized staff resend a participant's certificate without entering a different address
- **THEN** the system sends it to the email captured in the finalization revision

#### Scenario: Resend to a different address
- **WHEN** authorized staff resend a participant's certificate and supply a different address
- **THEN** the system sends it to that address without altering the stored participant email

### Requirement: Undeliverable participants are surfaced
The system SHALL identify finalized active participants without a deliverable email address and present them as delivery exceptions on the review screen, with an action to provide an address and send. An undeliverable participant SHALL NOT block finalization.

#### Scenario: List a participant missing an email
- **WHEN** a finalized revision has an active participant with no email
- **THEN** the review screen lists that participant as a delivery exception

#### Scenario: Send after providing an address
- **WHEN** authorized staff supply an address for a delivery exception
- **THEN** the system sends that participant's certificate to the supplied address

#### Scenario: Still finalize
- **WHEN** a participant has no deliverable email
- **THEN** the class still finalizes

### Requirement: The certificate email presents the completion
Each certificate email SHALL address the participant by name, present the course name, the completion date, the class hours, the lead instructor together with the assistant and any additional instructors, and the participant's represented agency, and identify that the participant's signed certificate is attached. For a document that is not labeled as an hours record, the email SHALL state formally that the named participant has completed the course. For a document labeled as an hours record, the email SHALL state that it records the hours the participant completed and is not the official certification.

#### Scenario: Present the class and instructor facts
- **WHEN** a certificate email is prepared for a participant
- **THEN** it shows the course, the completion date, the class hours, the lead instructor, the assistant when present, and any additional instructors

#### Scenario: Present a class with no assistant
- **WHEN** a certificate email is prepared for a class with a lead and only additional instructors
- **THEN** it lists the lead and the additional instructors without inventing an assistant

#### Scenario: Name the represented agency
- **WHEN** the participant's attendance recorded a represented agency
- **THEN** the message names that agency

#### Scenario: State completion formally
- **WHEN** a certificate email is prepared for a document that is not an hours record
- **THEN** the message states that the named participant has completed the course rather than only noting an attachment

#### Scenario: Identify the attachment
- **WHEN** a certificate email is prepared
- **THEN** the message tells the participant their signed certificate is attached

#### Scenario: Present an hours record distinctly
- **WHEN** a certificate email is prepared for a document labeled as an hours record
- **THEN** the message states that it records completed hours and is not the official certification

### Requirement: The certificate sentence maps the course facts to its blanks
The system SHALL render the completion sentence as `[first blank] hours [second blank] Course [third blank]`, printing the class hours together with the course type in the first blank, the class name in the second blank, and the course number in the third blank when the class has one. The system SHALL size each rendered value to fit its field so it does not overflow.

#### Scenario: Print the hours and type together
- **WHEN** a certificate is generated for a class with 2 hours and the Continuing Education type
- **THEN** the first blank reads "2 Continuing Education" so the sentence reads "2 Continuing Education hours"

#### Scenario: Print the class name in the second blank
- **WHEN** a certificate is generated for a class named Airway Management
- **THEN** the second blank reads "Airway Management" so the sentence reads "Airway Management Course"

#### Scenario: Print the course number when present
- **WHEN** the class has a course number
- **THEN** the third blank prints it

#### Scenario: Leave the number blank when absent
- **WHEN** the class has no course number
- **THEN** the third blank is left blank

#### Scenario: Fit a long value
- **WHEN** a value is too wide for its field at the default size
- **THEN** the system reduces its rendered size until it fits the field

### Requirement: Certificate values render on the certificate background
When rendering a completion certificate, the system SHALL clear each certificate text field's `/MK /BG` background before field appearances are regenerated and the form is flattened, so the rendered values sit directly on the certificate page background with no filled field box. The system SHALL leave template field backgrounds unchanged for every other generated PDF.

#### Scenario: Remove the field background
- **WHEN** a completion certificate page is rendered
- **THEN** no certificate text field carries a `/MK /BG` background and the flattened page paints no field-background rectangle

#### Scenario: Keep the rendered values
- **WHEN** a completion certificate is generated with the field backgrounds cleared
- **THEN** every certificate field still shows its mapped value

#### Scenario: Leave other generated PDFs unchanged
- **WHEN** an official roster or individual training notice is generated
- **THEN** its template field backgrounds remain exactly as supplied

### Requirement: Certificate values are centered in their fields
When rendering a completion certificate, the system SHALL center the participant name, class hours, class name, and course number within their respective fields. The participant name SHALL render centered beneath the "Awarded To" label. The system SHALL leave every other certificate field's alignment unchanged.

#### Scenario: Center the participant name
- **WHEN** a completion certificate is generated
- **THEN** the participant name is centered within the student-name field and appears centered beneath the "Awarded To" label

#### Scenario: Center the inline course values
- **WHEN** a completion certificate is generated for a class with hours, a class name, and a course number
- **THEN** the class hours, class name, and course number are each centered within their fields

#### Scenario: Leave other certificate fields alone
- **WHEN** a completion certificate is generated
- **THEN** the completion date and instructor fields keep their existing alignment

### Requirement: Certificate typography uses certificate typefaces
When rendering a completion certificate, the system SHALL render the non-signature fields in Libre Baskerville and the instructor signature in Allura, and SHALL embed both fonts in the generated PDF so the certificate renders consistently regardless of fonts installed on the reader's device. The system SHALL subset the embedded fonts and SHALL leave every other generated PDF in its existing typeface.

#### Scenario: Render the body in Libre Baskerville
- **WHEN** a completion certificate is generated
- **THEN** the participant name, class hours, class name, course number, completion date, and instructor fields are drawn in Libre Baskerville

#### Scenario: Render the signature in Allura
- **WHEN** a completion certificate is generated from a revision with a recorded attestation
- **THEN** the instructor signature is drawn in Allura

#### Scenario: Embed and subset the fonts
- **WHEN** a completion certificate PDF is produced
- **THEN** the Libre Baskerville and Allura fonts are embedded as subset font objects in the PDF rather than referenced from the reader's system

#### Scenario: Preserve other documents' typefaces
- **WHEN** an official roster or individual training notice is generated
- **THEN** it continues to render in its existing typeface

### Requirement: The roster is not attached to individual certificate emails
The system SHALL NOT include the KBEMS-E16 roster in a participant's individual certificate email. An individual certificate email SHALL contain only that participant's certificate.

#### Scenario: Email one participant's certificate
- **WHEN** the system sends a participant their certificate at finalization or on resend
- **THEN** the attachment contains only that participant's certificate and no roster pages

### Requirement: Initial-certification certificate states program hours

For an initial-certification program class, the certificate SHALL show the program hours as the class hours. The program hours SHALL be the same value used for the class total and participant credit rather than a one-day scheduled duration.

#### Scenario: Issue an EMT-B certificate

- **WHEN** an EMT-B initial-certification class is finalized
- **THEN** the certificate shows 160 hours

#### Scenario: Keep the program hours consistent

- **WHEN** an initial-certification certificate is generated
- **THEN** its class hours match the program hours stored on the revision

### Requirement: Individual certificate PDFs are clean standalone documents

The system SHALL emit each emailed or resent individual certificate as a standalone PDF with one document catalog and no template-level embedded files, so standard mobile PDF viewers can open the certificate reliably.

#### Scenario: Generate an individual certificate

- **WHEN** the system renders a certificate for email or resend
- **THEN** the resulting PDF has one document catalog and no embedded `Content Credentials`/C2PA file

#### Scenario: Preserve certificate content

- **WHEN** the system produces the clean individual certificate
- **THEN** the participant, course, signature, fonts, logo, and page layout match the rendered certificate content

#### Scenario: Keep the admin batch clean

- **WHEN** staff generate the certificate batch
- **THEN** the batch remains a clean document with the student-list cover followed by one certificate page per active participant

### Requirement: Internal documents identify an hours record

When the revision has an external certificate issuer or a participant's credited hours are below the class hours, the certificate course title SHALL append `— Hours Completed (Not Official Certification)` and the certificate email subject and heading SHALL identify the document as an hours record. A class with no external issuer and full participant credit SHALL use the ordinary official wording.

#### Scenario: Label an external-certificate class
- **WHEN** a certificate is generated for a revision whose class has an external certificate issuer
- **THEN** the certificate course title appends `— Hours Completed (Not Official Certification)`

#### Scenario: Label a partial-credit participant
- **WHEN** a certificate is generated for a participant whose credited hours are below the class hours
- **THEN** the certificate course title appends `— Hours Completed (Not Official Certification)`

#### Scenario: Leave an internal class unlabeled
- **WHEN** a certificate is generated for a class with no external issuer whose participant is credited the full class hours
- **THEN** the certificate course title does not append the hours-record label

#### Scenario: Mark the email
- **WHEN** a certificate email is prepared for a labeled hours record
- **THEN** its subject and heading identify the attachment as an hours record rather than the official certification

#### Scenario: Send again when the label changes
- **WHEN** a change causes a participant's certificate to become, or stop being, an hours record
- **THEN** the system sends the participant a new certificate email rather than suppressing it as unchanged

### Requirement: A completion notice is sent when external certification is issued without an internal certificate

When a revision has an external certificate issuer and the internal-certificate flag is off, the system SHALL send each active participant with a deliverable email a branded course-completed notice with no attachment that states the course is complete and reminds them to watch for their official certification. Delivery SHALL be recorded and SHALL NOT block or roll back finalization.

#### Scenario: Send the completion notice
- **WHEN** a finalized revision has an external issuer, the internal-certificate flag is off, and an active participant has a deliverable email
- **THEN** the system sends that participant a course-completed notice

#### Scenario: Omit the attachment
- **WHEN** the completion notice is sent
- **THEN** the message carries no certificate or roster attachment

#### Scenario: Exclude removed attendance
- **WHEN** a participant's attendance was removed before finalization
- **THEN** no completion notice is sent to that participant

#### Scenario: Do not notify without an external issuer
- **WHEN** a finalized revision has no external issuer and the internal-certificate flag is off
- **THEN** the system sends no completion notice

#### Scenario: Do not notify when an internal certificate is sent
- **WHEN** a finalized revision has the internal-certificate flag on
- **THEN** the system does not send the completion notice

#### Scenario: Finalization survives a notice failure
- **WHEN** a completion notice cannot be delivered
- **THEN** the finalization still succeeds and the failed delivery is recorded

### Requirement: Individual certificate sending is independent of the class flag

The system SHALL let authorized staff send an internal certificate to an individual active participant of a finalized revision whether the internal-certificate flag is on or off, and SHALL record the delivery and recipient.

#### Scenario: Send when the flag is off
- **WHEN** authorized staff send a certificate to an individual active participant of a finalized revision whose internal-certificate flag is off
- **THEN** the system sends that participant's certificate and records the delivery

#### Scenario: Send when the flag is on
- **WHEN** authorized staff send a certificate to an individual active participant of a finalized revision whose internal-certificate flag is on
- **THEN** the system sends that participant's certificate and records the delivery

#### Scenario: Refuse a removed participant
- **WHEN** authorized staff attempt to send a certificate to attendance removed before finalization
- **THEN** the system does not send a certificate

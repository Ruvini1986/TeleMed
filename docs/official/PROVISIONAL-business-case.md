# TeleMed BC-AINE-010 — Provisional Business Case

> **PROVISIONAL — NOT AN OFFICIAL DOCUMENT.** Compiled on 2026-12-24 from the supervisor's summary of the capstone guide and the existing project files. The official source is unavailable. Verify everything before relying on it.

## Scope
| ID | Capability |
|---|---|
| F-01 | Patient registration and profile |
| F-02 | Doctor catalogue, specialties and filtering |
| F-03 | 14-day availability |
| F-04 | Appointment booking with atomic slot reservation |
| F-05 | Cancellation up to one hour before the appointment |
| F-06 | Rescheduling with the same doctor |
| F-07 | Appointment lifecycle |
| F-08 | Consultation notes by the owning doctor after completion, append-only |
| F-09 | Admin doctor onboarding |
| F-10 | Patient, doctor and admin role-based access |

## Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-01 | Fixed-point money calculations |
| NFR-02 | Append-only appointment transitions, consultation notes and profile changes |
| NFR-03 | No plaintext medical history or consultation notes in logs |
| NFR-04 | API-boundary authentication, role separation and patient data isolation |
| NFR-05 | Append-only database migrations |
| NFR-06 | Structured JSON logs with correlation IDs |
| NFR-07 | Health endpoint returns HTTP 200 within one second after successful startup |
| NFR-08 | Architecture tests, atomic booking and immutable consultation notes |

## Acceptance criteria
| ID | Wording |
|---|---|
| AC-05 | Associated with slot conflict prevention; exact wording NEEDS OFFICIAL VERIFICATION |
| AC-01–AC-04, AC-06–AC-10 | NEEDS OFFICIAL VERIFICATION |

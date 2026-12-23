# Spec: TeleMed Core

Based on the provisional business case. "Assumption" marks a choice no source makes.

## Stack
TypeScript on Node 26, no runtime dependencies (`node:http`, `node:sqlite`, `node:crypto`). Static browser UI.

## Layers
`domain` (pure rules) ← `application` (use cases, repository port) ← `infrastructure` (SQLite, security, logging) and `api` (HTTP); `main.ts` wires them. `api` does not import `infrastructure`; only `infrastructure` contains SQL.

## Rules
- Roles: PATIENT self-registers; ADMIN is seeded from environment variables; DOCTOR is onboarded by ADMIN.
- Profile: patient reads and changes own name, date of birth, medical history. Each change appends a version.
- Doctors: name, specialty, fee, daily working hours. Catalogue filters by specialty and name.
- Availability: 30-minute slots for the next 14 days. Assumption: times are UTC, every day is a working day.
- Booking: only a future slot inside the window and working hours; one active appointment per doctor and slot (AC-05).
- States: BOOKED → CANCELLED or COMPLETED; reschedule keeps BOOKED. CANCELLED and COMPLETED are final.
- Cancel: owning patient, at least 60 minutes before start. Reschedule: same doctor, same 60-minute limit (assumption).
- Complete: owning doctor, at or after start (assumption).
- Notes: owning doctor, COMPLETED only, append-only. Readers: that doctor and that patient (assumption); not admin.
- Login: 5 failed attempts per email lock it for 15 minutes (assumption; held in memory).
- Money: integer minor units; no floating point (NFR-01).
- History tables reject UPDATE and DELETE (NFR-02). Applied migrations must not change (NFR-05).
- Logs: JSON with correlation ID; no bodies, tokens or health data (NFR-03, NFR-06).
- `GET /health` returns 200 (NFR-07).

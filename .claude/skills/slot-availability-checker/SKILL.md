---
name: slot-availability-checker
description: Checks whether a doctor's slot is open in a TeleMed database. Use when asked why a slot cannot be booked or what is free.
---
Run `node scripts/check-slot.ts <database> <doctorId> [slotStartISO]` (the app's database is `data/telemed.db`). The script is read-only and fails if the file does not exist.
`inWindow: false` means past, off the 30-minute grid, outside working hours or beyond 14 days. `reserved: true` means booked.
Use synthetic data only.

// Usage: node scripts/check-slot.ts <database> <doctorId> [slotStartISO]
// Read-only: never creates or migrates a database.
import { existsSync, statSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { isBookable, slotsInWindow } from '../src/domain/slots.ts';
import { sqliteRepository } from '../src/infrastructure/repository.ts';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const [database, doctorId, slot] = process.argv.slice(2);
if (!database || !doctorId) fail('Usage: check-slot.ts <database> <doctorId> [slotStartISO]');
if (!existsSync(database) || !statSync(database).isFile()) fail('Database file not found');
const db = new DatabaseSync(database, { readOnly: true });
let doctor, taken;
try {
  const repo = sqliteRepository(db);
  doctor = repo.findDoctor(doctorId);
  taken = new Set(repo.takenSlots(doctorId));
} catch {
  fail('Not a TeleMed database');
}
if (!doctor) fail('Doctor not found');
const now = new Date();
console.log(JSON.stringify(slot
  ? { slot, inWindow: isBookable(slot, doctor, now), reserved: taken.has(slot), available: isBookable(slot, doctor, now) && !taken.has(slot) }
  : { open: slotsInWindow(doctor, now).filter((s) => !taken.has(s)) }));

import { existsSync } from 'node:fs';
import { block, readEdit } from './input.ts';

const { path, text } = readEdit();
if (/\/infrastructure\/migrations\/.+\.sql$/.test(path) && existsSync(path)) {
  block('Slot atomicity: applied migrations are append-only (NFR-05). Add a new numbered migration.');
}
if (/(^|\/)src\//.test(path)) {
  if (/(REPLACE|INSERT\s+OR\s+(REPLACE|IGNORE))\s+INTO\s+slot_reservations/i.test(text)) block('Slot atomicity: a conflicting reservation must fail, not replace or be ignored.');
  if (/DROP\s+TABLE\s+slot_reservations/i.test(text)) block('Slot atomicity: the reservation table enforces one booking per slot.');
  if (/INSERT\s+INTO\s+slot_reservations/i.test(text) && !path.endsWith('/infrastructure/repository.ts')) block('Slot atomicity: reserve slots only through Repository.reserveSlot.');
}

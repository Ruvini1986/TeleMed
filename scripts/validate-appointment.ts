// Usage: node scripts/validate-appointment.ts <status> <action> <slotStartISO> [nowISO]
import { transition, type Action, type Status } from '../src/domain/appointment.ts';

const [status, action, slot, now] = process.argv.slice(2);
if (!['BOOKED', 'CANCELLED', 'COMPLETED'].includes(status) || !['CANCEL', 'RESCHEDULE', 'COMPLETE'].includes(action) || Number.isNaN(Date.parse(slot))) {
  console.error('Usage: validate-appointment.ts <BOOKED|CANCELLED|COMPLETED> <CANCEL|RESCHEDULE|COMPLETE> <slotStartISO> [nowISO]');
  process.exit(1);
}
try {
  console.log(JSON.stringify({ allowed: true, next: transition(status as Status, action as Action, slot, now ? new Date(now) : new Date()) }));
} catch (error) {
  console.log(JSON.stringify({ allowed: false, reason: (error as Error).message }));
}

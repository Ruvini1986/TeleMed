import { ensure } from './errors.ts';

export type Status = 'BOOKED' | 'CANCELLED' | 'COMPLETED';
export type Action = 'RESCHEDULE' | 'CANCEL' | 'COMPLETE';

export const CUTOFF_MINUTES = 60;

/** Returns the status after `action`, or throws if the lifecycle or timing rules forbid it. */
export function transition(status: Status, action: Action, slotStart: string, now: Date): Status {
  ensure(status === 'BOOKED', 'CONFLICT', `A ${status} appointment cannot change`);
  const minutesLeft = (Date.parse(slotStart) - now.getTime()) / 60_000;
  if (action === 'COMPLETE') {
    ensure(minutesLeft <= 0, 'CONFLICT', 'An appointment cannot be completed before it starts');
    return 'COMPLETED';
  }
  ensure(minutesLeft >= CUTOFF_MINUTES, 'CONFLICT', 'Changes close one hour before the appointment');
  return action === 'CANCEL' ? 'CANCELLED' : 'BOOKED';
}

export function canWriteNote(status: Status, doctorId: string, actorId: string): void {
  ensure(doctorId === actorId, 'FORBIDDEN', 'Only the treating doctor can write notes');
  ensure(status === 'COMPLETED', 'CONFLICT', 'Notes require a completed appointment');
}

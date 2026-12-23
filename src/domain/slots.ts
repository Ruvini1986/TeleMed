export const SLOT_MINUTES = 30;
export const WINDOW_DAYS = 14;

export interface WorkingHours { startHour: number; endHour: number }

/** All bookable slot start times (UTC ISO) after `now`, over today and the following 13 days. */
export function slotsInWindow(hours: WorkingHours, now: Date): string[] {
  const slots: string[] = [];
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (let day = 0; day < WINDOW_DAYS; day++) {
    for (let minute = hours.startHour * 60; minute < hours.endHour * 60; minute += SLOT_MINUTES) {
      const start = midnight + day * 86_400_000 + minute * 60_000;
      if (start > now.getTime()) slots.push(new Date(start).toISOString());
    }
  }
  return slots;
}

export function isBookable(slotStart: string, hours: WorkingHours, now: Date): boolean {
  return slotsInWindow(hours, now).includes(slotStart);
}

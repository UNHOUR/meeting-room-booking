import {
  SLOT_DURATION_MINUTES,
  WEEKDAY_HOURS,
  WEEKEND_HOURS,
} from "./config";

type BusinessHours = {
  start: number;
  end: number;
};

export function isWeekend(date: string): boolean {
  const day = new Date(`${date}T12:00:00`).getDay();
  return day === 0 || day === 6;
}

export function getBusinessHoursForDate(date: string): BusinessHours {
  return isWeekend(date) ? WEEKEND_HOURS : WEEKDAY_HOURS;
}

export function formatBusinessHoursLabel(date: string): string {
  const hours = getBusinessHoursForDate(date);
  const closeHour = hours.end % 12 === 0 ? 12 : hours.end % 12;
  const closePeriod = hours.end >= 12 ? "PM" : "AM";
  return `8:00 AM – ${closeHour}:00 ${closePeriod}`;
}

export function minutesToLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${mins.toString().padStart(2, "0")} ${period}`;
}

export function formatTimeRange(startMinutes: number, endMinutes: number): string {
  return `${minutesToLabel(startMinutes)} – ${minutesToLabel(endMinutes)}`;
}

export function generateSlotStarts(date: string): number[] {
  const { start, end } = getBusinessHoursForDate(date);
  const slots: number[] = [];
  const startMinutes = start * 60;
  const endMinutes = end * 60;

  for (
    let current = startMinutes;
    current + SLOT_DURATION_MINUTES <= endMinutes;
    current += SLOT_DURATION_MINUTES
  ) {
    slots.push(current);
  }

  return slots;
}

export function isValidDateString(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
}

export function isFutureOrToday(date: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = new Date(`${date}T00:00:00`);
  return selected >= today;
}

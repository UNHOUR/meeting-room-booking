export const ROOMS = [
  {
    id: "room-a",
    name: "Floor 1 meeting room",
    floor: "Floor 1",
    capacity: 8,
  },
  {
    id: "room-b",
    name: "Floor 2 meeting room",
    floor: "Floor 2",
    capacity: 12,
  },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];

export const WEEKDAY_HOURS = {
  start: 8,
  end: 19,
};

export const WEEKEND_HOURS = {
  start: 8,
  end: 20,
};

export const SLOT_DURATION_MINUTES = 60;

export const ADMIN_COOKIE = "admin_session";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "changeme";
}

export function getFromEmail(): string {
  return process.env.FROM_EMAIL ?? "bookings@example.com";
}

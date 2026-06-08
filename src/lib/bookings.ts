import { v4 as uuidv4 } from "uuid";
import { ROOMS, SLOT_DURATION_MINUTES, type RoomId } from "./config";
import { getDb } from "./db";
import {
  generateSlotStarts,
  getBusinessHoursForDate,
  isFutureOrToday,
  isValidDateString,
} from "./time";

export type Booking = {
  id: string;
  roomId: RoomId;
  roomName: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  startMinutes: number;
  endMinutes: number;
  createdAt: string;
};

type BookingRow = {
  id: string;
  room_id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  start_minutes: number;
  end_minutes: number;
  created_at: string;
};

function rowToBooking(row: BookingRow): Booking {
  const room = ROOMS.find((item) => item.id === row.room_id);
  return {
    id: row.id,
    roomId: row.room_id as RoomId,
    roomName: room?.name ?? row.room_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    date: row.date,
    startMinutes: row.start_minutes,
    endMinutes: row.end_minutes,
    createdAt: row.created_at,
  };
}

function overlaps(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && startB < endA;
}

function isValidRoom(roomId: string): roomId is RoomId {
  return ROOMS.some((room) => room.id === roomId);
}

function isValidSlot(date: string, startMinutes: number): boolean {
  const { end } = getBusinessHoursForDate(date);
  const validStarts = generateSlotStarts(date);
  return (
    validStarts.includes(startMinutes) &&
    startMinutes + SLOT_DURATION_MINUTES <= end * 60
  );
}

export function listBookings(options?: {
  roomId?: RoomId;
  date?: string;
}): Booking[] {
  const db = getDb();
  let query = "SELECT * FROM bookings";
  const params: string[] = [];
  const clauses: string[] = [];

  if (options?.roomId) {
    clauses.push("room_id = ?");
    params.push(options.roomId);
  }

  if (options?.date) {
    clauses.push("date = ?");
    params.push(options.date);
  }

  if (clauses.length > 0) {
    query += ` WHERE ${clauses.join(" AND ")}`;
  }

  query += " ORDER BY date ASC, start_minutes ASC";

  const rows = db.prepare(query).all(...params) as BookingRow[];
  return rows.map(rowToBooking);
}

export function getAvailableSlots(roomId: RoomId, date: string): number[] {
  if (!isValidDateString(date) || !isFutureOrToday(date)) {
    return [];
  }

  const bookings = listBookings({ roomId, date });
  return generateSlotStarts(date).filter((start) => {
    const end = start + SLOT_DURATION_MINUTES;
    return !bookings.some((booking) =>
      overlaps(start, end, booking.startMinutes, booking.endMinutes),
    );
  });
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function createBooking(input: {
  roomId: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  startMinutes: number;
}): Booking {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();

  if (!isValidRoom(input.roomId)) {
    throw new Error("Please select a valid meeting room.");
  }

  if (!name) {
    throw new Error("Name is required.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  if (!phone) {
    throw new Error("Phone number is required.");
  }

  if (!isValidPhone(phone)) {
    throw new Error("Please enter a valid phone number.");
  }

  if (!isValidDateString(input.date) || !isFutureOrToday(input.date)) {
    throw new Error("Please choose a valid future date.");
  }

  if (!isValidSlot(input.date, input.startMinutes)) {
    throw new Error("Please choose a valid time slot.");
  }

  const endMinutes = input.startMinutes + SLOT_DURATION_MINUTES;
  const existing = listBookings({ roomId: input.roomId, date: input.date });
  const conflict = existing.some((booking) =>
    overlaps(
      input.startMinutes,
      endMinutes,
      booking.startMinutes,
      booking.endMinutes,
    ),
  );

  if (conflict) {
    throw new Error("That time slot is no longer available.");
  }

  const booking: Booking = {
    id: uuidv4(),
    roomId: input.roomId,
    roomName: ROOMS.find((room) => room.id === input.roomId)!.name,
    name,
    email,
    phone,
    date: input.date,
    startMinutes: input.startMinutes,
    endMinutes,
    createdAt: new Date().toISOString(),
  };

  const db = getDb();
  db.prepare(
    `INSERT INTO bookings
      (id, room_id, name, email, phone, date, start_minutes, end_minutes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    booking.id,
    booking.roomId,
    booking.name,
    booking.email,
    booking.phone,
    booking.date,
    booking.startMinutes,
    booking.endMinutes,
    booking.createdAt,
  );

  return booking;
}

export function deleteBooking(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM bookings WHERE id = ?").run(id);
  return result.changes > 0;
}

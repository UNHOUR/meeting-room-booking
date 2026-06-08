import { NextResponse } from "next/server";
import { createBooking, listBookings } from "@/lib/bookings";
import { sendBookingConfirmation } from "@/lib/email";
import { isAdminAuthenticated } from "@/lib/auth";
import type { RoomId } from "@/lib/config";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId") ?? undefined;
  const date = searchParams.get("date") ?? undefined;
  const admin = await isAdminAuthenticated();

  if (!admin && !roomId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = listBookings({
    roomId: roomId as RoomId | undefined,
    date,
  });

  if (!admin) {
    return NextResponse.json(
      bookings.map((booking) => ({
        date: booking.date,
        startMinutes: booking.startMinutes,
        endMinutes: booking.endMinutes,
      })),
    );
  }

  return NextResponse.json(bookings);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const booking = createBooking({
      roomId: body.roomId,
      name: body.name,
      email: body.email,
      phone: body.phone,
      date: body.date,
      startMinutes: Number(body.startMinutes),
    });

    const emailResult = await sendBookingConfirmation(booking);

    return NextResponse.json({
      booking,
      email: emailResult,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

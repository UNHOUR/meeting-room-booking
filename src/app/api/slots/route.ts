import { NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/bookings";
import { ROOMS, type RoomId } from "@/lib/config";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId");
  const date = searchParams.get("date");

  if (!roomId || !date) {
    return NextResponse.json(
      { error: "roomId and date are required." },
      { status: 400 },
    );
  }

  if (!ROOMS.some((room) => room.id === roomId)) {
    return NextResponse.json({ error: "Invalid room." }, { status: 400 });
  }

  const slots = getAvailableSlots(roomId as RoomId, date);
  return NextResponse.json({ slots });
}

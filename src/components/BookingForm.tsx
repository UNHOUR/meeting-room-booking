"use client";

import { useEffect, useMemo, useState } from "react";
import { ROOMS, SLOT_DURATION_MINUTES, type RoomId } from "@/lib/config";
import { formatBusinessHoursLabel, minutesToLabel } from "@/lib/time";

type BookingResponse = {
  booking: {
    id: string;
    roomName: string;
    date: string;
    startMinutes: number;
    endMinutes: number;
  };
  email: {
    sent: boolean;
    message: string;
  };
};

function todayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function BookingForm() {
  const [roomId, setRoomId] = useState<RoomId>("room-a");
  const [date, setDate] = useState(todayString());
  const [slots, setSlots] = useState<number[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<BookingResponse | null>(null);

  const selectedRoom = useMemo(
    () => ROOMS.find((room) => room.id === roomId),
    [roomId],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadSlots() {
      setLoadingSlots(true);
      setError("");
      setSelectedSlot(null);

      try {
        const response = await fetch(
          `/api/slots?roomId=${roomId}&date=${date}`,
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Unable to load time slots.");
        }

        if (!cancelled) {
          setSlots(data.slots);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setSlots([]);
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Unable to load time slots.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      }
    }

    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [roomId, date]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (selectedSlot === null) {
      setError("Please choose a time slot.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          name,
          email,
          phone,
          date,
          startMinutes: selectedSlot,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to create booking.");
      }

      setSuccess(data);
      setName("");
      setEmail("");
      setPhone("");
      setSelectedSlot(null);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create booking.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          ✓
        </div>
        <h2 className="text-2xl font-semibold text-emerald-900">
          Booking confirmed
        </h2>
        <p className="mt-2 text-emerald-800">
          {success.booking.roomName} on {success.booking.date} at{" "}
          {minutesToLabel(success.booking.startMinutes)}.
        </p>
        <p className="mt-2 text-sm text-emerald-700">{success.email.message}</p>
        <button
          type="button"
          onClick={() => setSuccess(null)}
          className="mt-6 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800"
        >
          Book another room
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          1. Choose a room
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROOMS.map((room) => {
            const selected = room.id === roomId;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setRoomId(room.id)}
                className={`rounded-2xl border p-5 text-left transition ${
                  selected
                    ? "border-indigo-500 bg-indigo-50 shadow-sm"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <p className="text-lg font-semibold text-slate-900">
                  {room.name}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Seats up to {room.capacity}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          2. Pick a date
        </h2>
        <input
          type="date"
          value={date}
          min={todayString()}
          onChange={(event) => setDate(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-indigo-500 focus:ring-2"
          required
        />
      </section>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-500">
          3. Pick a time ({SLOT_DURATION_MINUTES}-minute slots)
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          Available {formatBusinessHoursLabel(date)}
        </p>
        {loadingSlots ? (
          <p className="text-sm text-slate-500">Loading available times...</p>
        ) : slots.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500">
            No available slots for {selectedRoom?.name} on this date.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {slots.map((slot) => {
              const selected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    selected
                      ? "border-indigo-500 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                  }`}
                >
                  {minutesToLabel(slot)}
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          4. Your details
        </h2>
        <input
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-indigo-500 focus:ring-2"
          required
        />
        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-indigo-500 focus:ring-2"
          required
        />
        <input
          type="tel"
          placeholder="Phone number"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-900 outline-none ring-indigo-500 focus:ring-2"
          required
        />
      </section>

      {error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting || selectedSlot === null}
        className="w-full rounded-full bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {submitting ? "Booking..." : "Confirm booking"}
      </button>
    </form>
  );
}

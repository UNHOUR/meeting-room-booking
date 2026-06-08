"use client";

import { useEffect, useState } from "react";
import { formatTimeRange } from "@/lib/time";

type Booking = {
  id: string;
  roomName: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  startMinutes: number;
  endMinutes: number;
};

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookings() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/bookings");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to load bookings.");
      }

      setBookings(data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load bookings.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function cancelBooking(id: string) {
    if (!confirm("Cancel this booking?")) return;

    const response = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json();
      alert(data.error ?? "Unable to cancel booking.");
      return;
    }

    setBookings((current) => current.filter((booking) => booking.id !== id));
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Bookings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage reservations for both meeting rooms.
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Log out
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading bookings...</p>
      ) : error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : bookings.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">
          No bookings yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Room</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Guest</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="px-4 py-4 font-medium">{booking.roomName}</td>
                  <td className="px-4 py-4">{booking.date}</td>
                  <td className="px-4 py-4">
                    {formatTimeRange(
                      booking.startMinutes,
                      booking.endMinutes,
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div>{booking.name}</div>
                    <div className="text-slate-500">{booking.email}</div>
                    <div className="text-slate-500">{booking.phone}</div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => cancelBooking(booking.id)}
                      className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

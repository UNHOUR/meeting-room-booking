import BookingForm from "@/components/BookingForm";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-full bg-slate-100">
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Meeting rooms
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">
            Book a room
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Reserve the Floor 1 or Floor 2 meeting room. Open
            weekdays 8 AM–7 PM and weekends 8 AM–8 PM.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <BookingForm />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Staff?{" "}
          <Link href="/admin" className="font-medium text-indigo-600 hover:underline">
            Open admin dashboard
          </Link>
        </p>
      </main>
    </div>
  );
}

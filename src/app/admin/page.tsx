import AdminPageClient from "@/components/AdminPageClient";
import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/auth";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  return (
    <div className="min-h-full bg-slate-100">
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="mb-6 text-sm text-slate-500">
          <Link href="/" className="font-medium text-indigo-600 hover:underline">
            ← Back to booking page
          </Link>
        </p>
        <AdminPageClient initialAuthenticated={authenticated} />
      </main>
    </div>
  );
}

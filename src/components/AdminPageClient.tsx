"use client";

import { useState } from "react";
import AdminDashboard from "./AdminDashboard";
import AdminLogin from "./AdminLogin";

type AdminPageClientProps = {
  initialAuthenticated: boolean;
};

export default function AdminPageClient({
  initialAuthenticated,
}: AdminPageClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);

  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />;
  }

  return <AdminDashboard />;
}

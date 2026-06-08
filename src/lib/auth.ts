import { cookies } from "next/headers";
import { ADMIN_COOKIE, getAdminPassword } from "./config";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE);
  return session?.value === "authenticated";
}

export function verifyAdminPassword(password: string): boolean {
  return password === getAdminPassword();
}

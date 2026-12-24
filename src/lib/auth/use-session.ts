"use client";

import { useSyncExternalStore } from "react";
import { getSession, subscribeSession, type Session } from "./session";

/** `undefined` selama render server/hidrasi; `null` bila tidak ada sesi. */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore(subscribeSession, getSession, () => undefined);
}

/** Peran yang boleh mengubah data dan mengelola pengguna. "ADMIN" hanya ada di sesi lama yang tersimpan;
 * dianggap OPERATOR sampai pengguna masuk lagi. */
export const WRITE_ROLES: readonly string[] = ["OPERATOR", "ADMIN"];

/** VIEWER hanya memantau: tombol aksi disembunyikan. */
export function useCanWrite(): boolean {
  const session = useSession();
  return !!session && WRITE_ROLES.includes(session.user.role);
}

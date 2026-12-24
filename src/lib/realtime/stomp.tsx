"use client";

import { Client } from "@stomp/stompjs";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useSyncExternalStore } from "react";
import { realtimeUrl } from "@/config/site";
import { qk } from "@/lib/api/query-keys";
import { applyRealtimeEvent } from "./apply";

export type ConnectionState = "connected" | "connecting" | "disconnected";

// ── Store status koneksi (dibaca header & kartu) ─────────────────────────────
let state: ConnectionState = "connecting";
const listeners = new Set<() => void>();

function setState(next: ConnectionState) {
  if (next === state) return;
  state = next;
  listeners.forEach((l) => l());
}

export function useConnectionState(): ConnectionState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => "connecting" as const,
  );
}

/** STOMP lewat WebSocket native; token di frame CONNECT. Overview diambil ulang tiap tersambung untuk
 * menutup event yang terlewat. */
export function useRealtime(token: string | null) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!token) {
      setState("disconnected");
      return;
    }
    setState("connecting");
    // Kegagalan pertama masih dianggap "menyambung"; setelah itu "terputus".
    let failures = 0;
    const client = new Client({
      brokerURL: realtimeUrl(),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5_000,
      heartbeatIncoming: 20_000,
      heartbeatOutgoing: 20_000,
      debug: () => {},
      onConnect: () => {
        failures = 0;
        setState("connected");
        client.subscribe("/topic/events", (msg) => {
          try {
            applyRealtimeEvent(qc, JSON.parse(msg.body));
          } catch {
            // Pesan rusak diabaikan.
          }
        });
        // Ambil event yang terlewat, kecuali overview baru saja diambil (koneksi pertama).
        const fetchedAt = qc.getQueryState(qk.overview)?.dataUpdatedAt ?? 0;
        if (Date.now() - fetchedAt > 3_000) void qc.invalidateQueries({ queryKey: qk.overview }, { cancelRefetch: false });
      },
      onWebSocketClose: () => {
        failures++;
        setState(failures >= 2 ? "disconnected" : "connecting");
      },
      onStompError: () => setState("disconnected"),
    });
    client.activate();
    return () => {
      void client.deactivate();
      setState("disconnected");
    };
  }, [token, qc]);
}

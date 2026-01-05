"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DocumentClientSnapshot } from "@/lib/documentClient";

export interface Toast {
  id: number;
  message: string;
}

const TOAST_MS = 3000;

// The server does not send existing presence on join; people already in the
// document appear with their next heartbeat (every 8s).
const SETTLE_MS = 9000;

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const show = useCallback((message: string) => {
    const id = ++nextId.current;
    setToasts((current) => [...current, { id, message }]);
    setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.id !== id)),
      TOAST_MS,
    );
  }, []);

  return { toasts, show };
}

/** Announces reconnects and new collaborators. Only reads the snapshot. */
export function useDocumentToasts(
  snapshot: DocumentClientSnapshot,
  show: (message: string) => void,
) {
  const openedAt = useRef<number | null>(null);
  const dropped = useRef(false);
  const seen = useRef(new Set<string>());

  const { connectionState, presence, replicaId } = snapshot;

  useEffect(() => {
    if (connectionState === "open") {
      openedAt.current ??= Date.now();
      if (dropped.current) show("Reconnected");
      dropped.current = false;
    } else if (connectionState === "closed" && openedAt.current !== null) {
      dropped.current = true;
    }
  }, [connectionState, show]);

  useEffect(() => {
    const settled =
      openedAt.current !== null && Date.now() - openedAt.current > SETTLE_MS;

    for (const entry of presence) {
      if (entry.replicaId === replicaId || seen.current.has(entry.replicaId)) {
        continue;
      }
      seen.current.add(entry.replicaId);
      if (settled) show(`${entry.name ?? "Someone"} joined`);
    }
  }, [presence, replicaId, show]);
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 24 }}
            className="rounded-full border border-mint bg-panel px-4 py-2.5 text-sm font-medium text-snow shadow-lg"
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

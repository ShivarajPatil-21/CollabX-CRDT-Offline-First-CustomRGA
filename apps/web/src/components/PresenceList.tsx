"use client";

import type { CSSProperties } from "react";
import type {
  ConnectionState,
  DocumentClientSnapshot,
} from "@/lib/documentClient";

interface PresenceListProps {
  snapshot: DocumentClientSnapshot;
}

const STATE_LABEL: Record<ConnectionState, string> = {
  open: "Live",
  connecting: "Connecting",
  closed: "Offline",
};

const STATE_CLASSES: Record<ConnectionState, string> = {
  open: "border-mint text-mint",
  connecting: "border-line text-haze",
  closed: "border-dashed border-haze text-haze",
};

const DOT_CLASSES: Record<ConnectionState, string> = {
  open: "bg-mint",
  connecting: "animate-pulse bg-haze",
  closed: "bg-haze",
};

function dotStyle(color: string): CSSProperties {
  return { backgroundColor: color };
}

export function PresenceList({ snapshot }: PresenceListProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {snapshot.name && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1 text-xs font-medium">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={dotStyle(snapshot.color)}
            />
            {snapshot.name} <span className="text-haze">(you)</span>
          </span>
        )}
        {snapshot.presence.map((entry) => (
          <span
            key={entry.replicaId}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1 text-xs font-medium"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={dotStyle(entry.color ?? "#999999")}
            />
            {entry.name ?? "Anonymous"}
          </span>
        ))}
      </div>

      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${STATE_CLASSES[snapshot.connectionState]}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[snapshot.connectionState]}`}
        />
        {STATE_LABEL[snapshot.connectionState]}
      </span>
    </div>
  );
}

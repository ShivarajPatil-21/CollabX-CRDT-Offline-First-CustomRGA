"use client";

import { useEffect, useRef } from "react";
import Quill from "quill";
import Delta from "quill-delta";
import QuillCursors from "quill-cursors";
import "quill/dist/quill.snow.css";
import "quill-cursors/css";
import type { DocumentClient, RemotePresence } from "@/lib/documentClient";
import type { QuillDelta } from "@/lib/deltaToEdits";
import { EDITOR_FORMATS } from "@/lib/formats";

Quill.register("modules/cursors", QuillCursors);

interface EditorProps {
  client: DocumentClient;
  onReady: (quill: Quill | null) => void;
}

// Colours that stay readable on the dark page.
const TEXT_COLORS = [false, "#8b6cff", "#4ee6b8", "#ff8fa3", "#ffd166", "#7cc4ff"];
const HIGHLIGHTS = [false, "#46368a", "#14594a", "#6e2c3b", "#6b541b", "#1f4a6e"];

const TOOLBAR = [
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: TEXT_COLORS }, { background: HIGHLIGHTS }],
  [{ list: "ordered" }, { list: "bullet" }, { list: "check" }],
  ["blockquote", "code-block", "link"],
  [{ align: [] }],
  ["clean"],
];

// "# " and "> " at the start of a line. Quill already handles the list ones.
function blockShortcut(
  prefix: RegExp,
  format: string,
  value: (typed: string) => number | boolean,
) {
  return {
    key: " ",
    collapsed: true,
    format: { "code-block": false },
    prefix,
    handler(
      this: { quill: Quill },
      range: { index: number },
      context: { prefix: string },
    ) {
      const start = range.index - context.prefix.length;
      this.quill.deleteText(start, context.prefix.length, "user");
      this.quill.formatLine(start, 1, format, value(context.prefix), "user");
      this.quill.setSelection(start, 0, "silent");
      return false;
    },
  };
}

function toQuillRange(
  selection: RemotePresence["selection"],
): { index: number; length: number } | null {
  if (!selection) return null;
  const index = Math.min(selection.anchor, selection.head);

  const length = Math.abs(selection.head - selection.anchor);

  return { index, length };
}

export function Editor({ client, onReady }: EditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    container.innerHTML = "";
    const editorEl = document.createElement("div");
    container.appendChild(editorEl);

    const quill = new Quill(editorEl, {
      theme: "snow",
      placeholder: "Start writing…",
      formats: EDITOR_FORMATS,
      modules: {
        cursors: true,
        toolbar: TOOLBAR,
        // Undo only your own edits, adjusted for what others change.
        history: { userOnly: true },
        keyboard: {
          bindings: {
            heading: blockShortcut(/^#{1,3}$/, "header", (typed) => typed.length),
            quote: blockShortcut(/^>$/, "blockquote", () => true),
          },
        },
      },
    });

    const cursors = quill.getModule("cursors") as QuillCursors;

    const knownCursorIds = new Set<string>();

    const syncCursors = () => {
      const { replicaId: ownReplicaId, presence } = client.getSnapshot();

      const activeIds = new Set(presence.map((entry) => entry.replicaId));

      for (const id of knownCursorIds) {
        if (!activeIds.has(id)) {
          cursors.removeCursor(id);
          knownCursorIds.delete(id);
        }
      }

      const docLength = quill.getLength();

      for (const entry of presence) {
        if (entry.replicaId === ownReplicaId) continue;
        const range = toQuillRange(entry.selection);

        if (!range) {
          if (knownCursorIds.has(entry.replicaId)) {
            cursors.removeCursor(entry.replicaId);
            knownCursorIds.delete(entry.replicaId);
          }

          continue;
        }

        const maxIndex = Math.max(0, docLength - 1);

        const index = Math.min(range.index, maxIndex);

        const length = Math.min(range.length, maxIndex - index);

        if (!knownCursorIds.has(entry.replicaId)) {
          cursors.createCursor(
            entry.replicaId,
            entry.name ?? "Anonymous",
            entry.color ?? "#999999",
          );
          knownCursorIds.add(entry.replicaId);
        }

        cursors.moveCursor(entry.replicaId, { index, length });
      }
    };

    quill.setContents(new Delta(client.getContentsForEditor()), "silent");

    const handleTextChange = (
      delta: QuillDelta,
      _oldDelta: unknown,
      source: string,
    ) => {

      if (source !== "user") return;
      client.applyEditorDelta(delta);
    };
    quill.on("text-change", handleTextChange);

    const handleSelectionChange = (
      range: { index: number; length: number } | null,
      _oldRange: unknown,
      source: string,
    ) => {
      if (source !== "user") return;

      if (range == null) {
        client.updatePresence(null, null);
      } else {
        client.updatePresence(range.index, {
          anchor: range.index,
          head: range.index + range.length,
        });
      }
    };
    quill.on("selection-change", handleSelectionChange);

    const unsubscribe = client.subscribe(() => {
      const currentDelta = quill.getContents();

      const nextDelta = new Delta(client.getContentsForEditor());

      const diff = currentDelta.diff(nextDelta);

      if (diff.ops.length > 0) {
        quill.updateContents(diff, "api");
      }

      syncCursors();
    });

    syncCursors();
    onReady(quill);

    return () => {
      onReady(null);
      quill.off("text-change", handleTextChange);
      quill.off("selection-change", handleSelectionChange);
      unsubscribe();
      cursors.clearCursors();
      container.innerHTML = "";
    };
  }, [client, onReady]);

  return (
    <div className="rounded-3xl border border-line bg-panel transition-colors focus-within:border-iris">
      <div ref={containerRef} className="editor" />
    </div>
  );
}

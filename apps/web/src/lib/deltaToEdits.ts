import type { FormatMark, FormatPatch } from "@collabx/crdt";
import { attributesFor, END_MARK, isMarkOf, marksFor } from "./formats";

export interface DeltaOp {
  insert?: string | Record<string, unknown>;
  delete?: number;
  retain?: number;
  attributes?: Record<string, unknown>;
}

export interface QuillDelta {
  ops: DeltaOp[];
}

export type Edit =
  | { kind: "insert"; index: number; value: string; attrs?: FormatMark }
  | { kind: "delete"; index: number }
  | { kind: "format"; index: number; length: number; attrs: FormatPatch };

/** Document contents as the CRDT returns them, final newline included. */
export type StoredContents = Array<{ insert: string; attributes?: FormatMark }>;

interface Node {
  char: string;
  marks?: FormatMark;
}

/** One entry per stored character. The CRDT's synthetic newline is left out. */
function toNodes(contents: StoredContents): Node[] {
  const nodes: Node[] = [];

  for (const run of contents) {
    for (const char of run.insert) {
      nodes.push({ char, marks: run.attributes });
    }
  }

  nodes.pop();
  return nodes;
}

const endsWithMarker = (nodes: Node[]) => {
  const last = nodes[nodes.length - 1];
  return last?.char === "\n" && last.marks?.[END_MARK] === true;
};

/** Converts stored contents into what the editor should show. */
export function toEditorContents(contents: StoredContents) {
  const nodes = toNodes(contents);
  if (!endsWithMarker(nodes)) nodes.push({ char: "\n" });

  const ops: Array<{ insert: string; attributes?: Record<string, unknown> }> = [];
  let previous = "";

  for (const node of nodes) {
    const attributes = attributesFor(node.marks);
    const signature = JSON.stringify(attributes);

    if (ops.length > 0 && signature === previous) {
      ops[ops.length - 1].insert += node.char;
    } else {
      ops.push(
        signature === "{}"
          ? { insert: node.char }
          : { insert: node.char, attributes },
      );
      previous = signature;
    }
  }

  return ops;
}

function toFormatMark(
  attributes: Record<string, unknown> | undefined,
): FormatMark | undefined {
  const mark: FormatMark = {};

  for (const [key, value] of Object.entries(attributes ?? {})) {
    for (const name of marksFor(key, value)) mark[name] = true;
  }

  return Object.keys(mark).length > 0 ? mark : undefined;
}

/** Turns on the new marks and turns off whatever they replace. */
function toFormatPatch(
  attributes: Record<string, unknown>,
  targets: Node[],
): FormatPatch | undefined {
  const patch: FormatPatch = {};

  for (const [key, value] of Object.entries(attributes)) {
    const next = marksFor(key, value);
    let found = false;

    for (const target of targets) {
      for (const mark of Object.keys(target.marks ?? {})) {
        if (isMarkOf(key, mark) && !next.includes(mark)) {
          patch[mark] = null;
          found = true;
        }
      }
    }

    for (const mark of next) patch[mark] = true;

    // Without stored marks to go by, clear the plain mark.
    if (next.length === 0 && !found) patch[key] = null;
  }

  return Object.keys(patch).length > 0 ? patch : undefined;
}

/**
 * Editor positions count UTF-16 units, while the CRDT counts characters (an
 * emoji is two units but one character). `contents` is the document before
 * this change.
 */
export function deltaToEdits(
  delta: QuillDelta,
  contents?: StoredContents,
): Edit[] {
  const edits: Edit[] = [];
  const nodes = contents ? toNodes(contents) : [];

  let index = 0;

  for (const op of delta.ops) {
    if (typeof op.retain === "number") {
      const start = index;
      let units = op.retain;

      while (units > 0 && index < nodes.length) {
        units -= nodes[index].char.length;
        index += 1;
      }

      // Anything left is the synthetic newline, or unknown without contents.
      const beyond = Math.max(units, 0);
      if (!contents) index += beyond;

      if (op.attributes) {
        const patch = toFormatPatch(op.attributes, nodes.slice(start, index));

        if (patch && index > start) {
          edits.push({
            kind: "format",
            index: start,
            length: index - start,
            attrs: patch,
          });
        }

        // Formatting the final newline: store a real one to hold the format.
        const attrs = toFormatMark(op.attributes);
        if (contents && beyond > 0 && attrs && !endsWithMarker(nodes)) {
          const marked: FormatMark = { ...attrs, [END_MARK]: true };
          edits.push({ kind: "insert", index, value: "\n", attrs: marked });
          nodes.splice(index, 0, { char: "\n", marks: marked });
          index += 1;
        }
      }

      continue;
    }

    if (typeof op.insert === "string") {
      const attrs = toFormatMark(op.attributes);

      for (const char of op.insert) {
        edits.push(
          attrs
            ? { kind: "insert", index, value: char, attrs }
            : { kind: "insert", index, value: char },
        );
        nodes.splice(index, 0, { char, marks: attrs });
        index += 1;
      }

      continue;
    }

    if (op.insert !== undefined) {
      index += 1;
      continue;
    }

    if (typeof op.delete === "number") {
      let units = op.delete;

      while (units > 0 && (!contents || index < nodes.length)) {
        units -= nodes[index]?.char.length ?? 1;
        edits.push({ kind: "delete", index });
        nodes.splice(index, 1);
      }
    }
  }

  return edits;
}

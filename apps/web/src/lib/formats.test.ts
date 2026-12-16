import { describe, expect, test } from "vitest";
import { Rga, type Op } from "@collabx/crdt";
import { opSchema } from "@collabx/protocol";
import { deltaToEdits, toEditorContents, type QuillDelta } from "./deltaToEdits";

function apply(rga: Rga, delta: QuillDelta): Op[] {
  const ops: Op[] = [];

  for (const edit of deltaToEdits(delta, rga.getContentsForEditor())) {
    if (edit.kind === "insert") {
      ops.push(rga.localInsert(edit.index, edit.value, edit.attrs));
    } else if (edit.kind === "delete") {
      ops.push(rga.localDelete(edit.index));
    } else {
      ops.push(...rga.localFormat(edit.index, edit.length, edit.attrs));
    }
  }

  for (const op of ops) expect(opSchema.safeParse(op).success).toBe(true);
  return ops;
}

const view = (rga: Rga) => toEditorContents(rga.getContentsForEditor());

function pair() {
  const a = new Rga("a");
  const b = new Rga("b");
  return { a, b };
}

describe("rich formats", () => {
  test("a heading on the last line survives and adds no extra line", () => {
    const { a, b } = pair();
    b.applyAll(apply(a, { ops: [{ insert: "Title" }] }));
    b.applyAll(
      apply(a, { ops: [{ retain: 5 }, { retain: 1, attributes: { header: 1 } }] }),
    );

    expect(view(b)).toEqual([
      { insert: "Title" },
      { insert: "\n", attributes: { header: 1 } },
    ]);
  });

  test("changing and clearing a value removes the old one", () => {
    const { a } = pair();
    apply(a, { ops: [{ insert: "hi", attributes: { color: "#ff0000" } }] });
    apply(a, { ops: [{ retain: 2, attributes: { color: "#00ff00" } }] });
    expect(view(a)[0].attributes).toEqual({ color: "#00ff00" });

    apply(a, { ops: [{ retain: 2, attributes: { color: null } }] });
    expect(view(a)).toEqual([{ insert: "hi\n" }]);
  });

  test("long links are split to fit the protocol and join back", () => {
    const { a } = pair();
    const link = `https://example.com/${"x".repeat(300)}`;
    apply(a, { ops: [{ insert: "go", attributes: { link } }] });
    expect(view(a)[0].attributes).toEqual({ link });
  });

  test("positions after an emoji stay correct", () => {
    const { a } = pair();
    apply(a, { ops: [{ insert: "😀ab" }] });
    apply(a, { ops: [{ retain: 3 }, { retain: 1, attributes: { bold: true } }] });
    apply(a, { ops: [{ retain: 2 }, { delete: 1 }] });
    expect(view(a)).toEqual([
      { insert: "😀" },
      { insert: "b", attributes: { bold: true } },
      { insert: "\n" },
    ]);
  });

  test("concurrent heading levels converge", () => {
    const { a, b } = pair();
    b.applyAll(apply(a, { ops: [{ insert: "x\ny" }] }));
    const fromA = apply(a, { ops: [{ retain: 1 }, { retain: 1, attributes: { header: 1 } }] });
    const fromB = apply(b, { ops: [{ retain: 1 }, { retain: 1, attributes: { header: 2 } }] });
    a.applyAll(fromB);
    b.applyAll(fromA);
    expect(view(a)).toEqual(view(b));
  });

  test("old documents with plain marks read the same", () => {
    const { a } = pair();
    a.localInsert(0, "b", { bold: true });
    expect(view(a)[0]).toEqual({ insert: "b", attributes: { bold: true } });
  });
});

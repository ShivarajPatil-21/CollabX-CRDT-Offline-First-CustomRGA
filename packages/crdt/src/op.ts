import { opIdToString, type OpId } from "./opId.js";
import type { FormatMark } from "./node.js";

export interface InsertOp {
  type: "insert";
  id: OpId;
  originId: OpId | null;
  value: string;
  attrs?: FormatMark;
}

export interface DeleteOp {
  type: "delete";
  targetId: OpId;
}
export interface FormatOp {
  type: "format";
  id: OpId;
  targetId: OpId;
  mark: string;
  value: true | null;
}

export type Op = InsertOp | DeleteOp | FormatOp;
export function opIdOf(op: Op): OpId {
  return op.type === "delete" ? op.targetId : op.id;
}

// A delete has no ID of its own, so its key is prefixed to keep it apart from
// the insert it targets.
export function opIdKeyOf(op: Op): string {
  const id = opIdToString(opIdOf(op));

  return op.type === "delete" ? `delete:${id}` : id;
}

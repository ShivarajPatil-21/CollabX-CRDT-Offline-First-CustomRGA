/**
 * The CRDT stores formatting as on/off marks. Formats that carry a value are
 * written into the mark name ("header=2"), so the engine, protocol and database
 * need no changes. Plain marks such as "bold" are stored as before.
 */

/** Marks the stored newline that stands in for the editor's final line break. */
export const END_MARK = "eol";

const TOGGLES = ["bold", "italic", "underline", "strike", "blockquote", "code-block"];
const VALUED = ["header", "list", "color", "background", "align", "link"];

export const EDITOR_FORMATS = [...TOGGLES, ...VALUED];

// The protocol limits a mark name to 100 characters, so long links are split.
const CHUNK = 90;
const MAX_LINK = 2000;

export type QuillAttributes = Record<string, string | number | boolean>;

export function marksFor(key: string, value: unknown): string[] {
  if (value === undefined || value === null || value === false) return [];
  if (TOGGLES.includes(key)) return [key];
  if (!VALUED.includes(key)) return value === true ? [key] : [];

  const text = String(value);

  if (key !== "link") {
    return text.length <= CHUNK ? [`${key}=${text}`] : [];
  }

  if (text.length > MAX_LINK) return [];

  const marks: string[] = [];
  for (let i = 0; i * CHUNK < text.length; i++) {
    marks.push(`link${i}=${text.slice(i * CHUNK, (i + 1) * CHUNK)}`);
  }
  return marks;
}

/** Whether a stored mark belongs to the given editor format. */
export function isMarkOf(key: string, mark: string): boolean {
  if (key === "link") return /^link\d+=/.test(mark);
  return mark === key || mark.startsWith(`${key}=`);
}

export function attributesFor(
  marks: Record<string, unknown> | undefined,
): QuillAttributes {
  const attributes: QuillAttributes = {};
  if (!marks) return attributes;

  const link: string[] = [];
  const names = Object.keys(marks).sort();

  for (const name of names) {
    const match = /^([a-z]+)(\d*)=([\s\S]*)$/.exec(name);

    if (!match) {
      if (name !== END_MARK) attributes[name] = true;
      continue;
    }

    const [, key, index, value] = match;
    if (key === "link") link[Number(index)] = value;
    // Sorted order makes concurrent values resolve the same way everywhere.
    else attributes[key] = key === "header" ? Number(value) : value;
  }

  if (link.length > 0) attributes.link = link.join("");

  // A line can only be one kind of block.
  const block = ["code-block", "header", "list", "blockquote"].find(
    (key) => key in attributes,
  );
  for (const key of ["header", "list", "blockquote", "code-block"]) {
    if (key !== block) delete attributes[key];
  }

  return attributes;
}

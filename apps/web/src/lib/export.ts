type Attributes = Record<string, unknown>;

export interface Segment {
  text: string;
  attributes: Attributes;
}

export interface Line {
  segments: Segment[];
  /** Formats of the whole line, such as header or list. */
  block: Attributes;
  text: string;
}

export function toLines(
  contents: Array<{ insert: string; attributes?: Attributes }>,
): Line[] {
  const lines: Line[] = [];
  let segments: Segment[] = [];

  for (const { insert, attributes = {} } of contents) {
    insert.split("\n").forEach((part, i) => {
      if (i > 0) {
        const text = segments.map((segment) => segment.text).join("");
        lines.push({ segments, block: attributes, text });
        segments = [];
      }
      if (part) segments.push({ text: part, attributes });
    });
  }

  return lines;
}

// Links and colours come from collaborators, so only known shapes are exported.
const safeLink = (value: unknown) =>
  typeof value === "string" && /^(https?:|mailto:)/i.test(value) ? value : null;
const safeColor = (value: unknown) =>
  typeof value === "string" && /^(#[0-9a-f]{3,8}|rgb\([\d, ]+\))$/i.test(value)
    ? value
    : null;

export function toMarkdown(lines: Line[]): string {
  const out: string[] = [];
  let number = 0;
  let inCode = false;

  for (const { segments, block, text } of lines) {
    if (Boolean(block["code-block"]) !== inCode) {
      out.push("```");
      inCode = !inCode;
    }
    if (inCode) {
      out.push(text);
      continue;
    }

    const body = segments
      .map(({ text, attributes }) => {
        const [, before, core, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
        if (!core) return text;
        let value = core.replace(/([\\`*_[\]<>])/g, "\\$1");
        if (attributes.bold) value = `**${value}**`;
        if (attributes.italic) value = `*${value}*`;
        if (attributes.strike) value = `~~${value}~~`;
        const link = safeLink(attributes.link);
        if (link) value = `[${value}](${link.replace(/\)/g, "%29")})`;
        return before + value + after;
      })
      .join("");

    number = block.list === "ordered" ? number + 1 : 0;

    if (block.header) out.push(`${"#".repeat(Number(block.header))} ${body}`);
    else if (block.list === "ordered") out.push(`${number}. ${body}`);
    else if (block.list === "checked") out.push(`- [x] ${body}`);
    else if (block.list === "unchecked") out.push(`- [ ] ${body}`);
    else if (block.list) out.push(`- ${body}`);
    else if (block.blockquote) out.push(`> ${body}`);
    else out.push(body);
  }

  if (inCode) out.push("```");

  return `${out.join("\n")}\n`;
}

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) => `&#${char.charCodeAt(0)};`,
  );

function inlineHtml({ text, attributes }: Segment): string {
  let value = escapeHtml(text);

  if (attributes.bold) value = `<strong>${value}</strong>`;
  if (attributes.italic) value = `<em>${value}</em>`;
  if (attributes.underline) value = `<u>${value}</u>`;
  if (attributes.strike) value = `<s>${value}</s>`;

  const color = safeColor(attributes.color);
  const background = safeColor(attributes.background);
  const style = [
    color && `color:${color}`,
    background && `background:${background}`,
  ]
    .filter(Boolean)
    .join(";");
  if (style) value = `<span style="${style}">${value}</span>`;

  const link = safeLink(attributes.link);
  if (link) value = `<a href="${escapeHtml(link)}">${value}</a>`;

  return value;
}

export function toHtml(lines: Line[], title: string): string {
  const out: string[] = [];
  let open = "";

  // Consecutive list items and code lines share one wrapper.
  const wrap = (tag: string) => {
    if (tag === open) return;
    if (open) out.push(`</${open}>`);
    if (tag) out.push(`<${tag}>`);
    open = tag;
  };

  for (const { segments, block, text } of lines) {
    const align = ["center", "right", "justify"].includes(String(block.align))
      ? ` style="text-align:${block.align}"`
      : "";
    const body = segments.map(inlineHtml).join("") || "<br>";

    if (block["code-block"]) {
      wrap("pre");
      out.push(escapeHtml(text));
    } else if (block.list) {
      wrap(block.list === "ordered" ? "ol" : "ul");
      const box =
        block.list === "checked" ? "☑ " : block.list === "unchecked" ? "☐ " : "";
      out.push(`<li${align}>${box}${body}</li>`);
    } else {
      wrap("");
      const tag = block.header
        ? `h${Number(block.header)}`
        : block.blockquote
          ? "blockquote"
          : "p";
      out.push(`<${tag}${align}>${body}</${tag}>`);
    }
  }
  wrap("");

  return `<!doctype html>\n<meta charset="utf-8">\n<title>${escapeHtml(title)}</title>\n<body style="max-width:40rem;margin:3rem auto;font-family:system-ui;line-height:1.7">\n${out.join("\n")}\n`;
}

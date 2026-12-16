import { describe, expect, test } from "vitest";
import { toHtml, toLines, toMarkdown } from "./export";

const lines = toLines([
  { insert: "Title" },
  { insert: "\n", attributes: { header: 1 } },
  { insert: "bold", attributes: { bold: true } },
  { insert: " and " },
  { insert: "bad", attributes: { link: "javascript:alert(1)" } },
  { insert: "<script>\nitem" },
  { insert: "\n", attributes: { list: "bullet" } },
]);

describe("export", () => {
  test("markdown keeps headings, lists and bold", () => {
    expect(toMarkdown(lines)).toBe(
      "# Title\n**bold** and bad\\<script\\>\n- item\n",
    );
  });

  test("html escapes text and drops unsafe links", () => {
    const html = toHtml(lines, "doc");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<li>item</li>");
    expect(html).toContain("&#60;script&#62;");
    expect(html).not.toContain("javascript:");
  });
});

"use client";

import { useEffect, useState } from "react";
import type Quill from "quill";
import { ChevronDown, ChevronUp, X } from "lucide-react";

function rangeFor(quill: Quill, index: number, length: number): Range | null {
  const [first, from] = quill.getLeaf(index + 1);
  const [last, to] = quill.getLeaf(index + length);
  if (!first || !last) return null;

  const range = document.createRange();
  // getLeaf reports the end of a node, hence one past the first character.
  range.setStart(first.domNode, from - 1);
  range.setEnd(last.domNode, to);
  return range;
}

export function FindBar({
  quill,
  onClose,
}: {
  quill: Quill | null;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState(0);
  const [jumps, setJumps] = useState(0);

  const matches: number[] = [];
  if (quill && query) {
    const text = quill.getText().toLowerCase();
    const needle = query.toLowerCase();
    for (let at = text.indexOf(needle); at !== -1; ) {
      matches.push(at);
      at = text.indexOf(needle, at + needle.length);
    }
  }
  const active = matches.length ? current % matches.length : 0;

  // Highlighting is drawn by the browser and leaves the document untouched.
  useEffect(() => {
    if (!quill || !query || !("highlights" in CSS)) return;

    const ranges = matches.map((at) => rangeFor(quill, at, query.length));
    const others = ranges.filter((range, i) => range && i !== active);
    CSS.highlights.set("find", new Highlight(...(others as Range[])));
    const range = ranges[active];
    if (range) CSS.highlights.set("find-current", new Highlight(range));

    return () => {
      CSS.highlights.delete("find");
      CSS.highlights.delete("find-current");
    };
  });

  // Scroll only when the reader searches or steps, not when others type.
  useEffect(() => {
    if (!quill || matches[active] === undefined) return;
    const [leaf] = quill.getLeaf(matches[active] + 1);
    leaf?.domNode.parentElement?.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quill, query, jumps]);

  function step(direction: number): void {
    if (matches.length === 0) return;
    setCurrent((active + direction + matches.length) % matches.length);
    setJumps((count) => count + 1);
  }

  const button =
    "rounded-full p-1.5 text-haze transition hover:bg-line hover:text-snow";

  return (
    <div
      role="search"
      className="flex items-center gap-2 rounded-full border border-line bg-panel py-1 pl-4 pr-2 focus-within:border-mint"
    >
      <input
        autoFocus
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCurrent(0);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") step(event.shiftKey ? -1 : 1);
          if (event.key === "Escape") {
            event.stopPropagation();
            onClose();
          }
        }}
        placeholder="Find in document"
        aria-label="Find in document"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-haze/60"
      />
      <span role="status" className="text-xs text-haze">
        {query && (matches.length ? `${active + 1}/${matches.length}` : "0/0")}
      </span>
      <button type="button" onClick={() => step(-1)} aria-label="Previous match" className={button}>
        <ChevronUp className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => step(1)} aria-label="Next match" className={button}>
        <ChevronDown className="h-4 w-4" />
      </button>
      <button type="button" onClick={onClose} aria-label="Close find" className={button}>
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

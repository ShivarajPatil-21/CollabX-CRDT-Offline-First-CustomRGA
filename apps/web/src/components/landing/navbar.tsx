"use client";

import { useEffect, useState } from "react";
import { Github, Plus } from "lucide-react";
import { REPO_URL, SECTIONS } from "@/lib/landing-data";

export function LandingNav({ onCreateNew }: { onCreateNew: () => void }) {
  const [active, setActive] = useState("");

  // The section crossing the middle of the screen is the current one.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          if (entry.isIntersecting) setActive(id);
          else setActive((current) => (current === id ? "" : current));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    for (const section of SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <a href="#" className="text-lg font-semibold tracking-tight">
            Collab<span className="text-mint">X</span>
          </a>

          <div className="flex items-center gap-2">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="CollabX on GitHub"
              className="rounded-full p-2.5 text-haze transition hover:bg-line hover:text-snow"
            >
              <Github className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium transition hover:border-mint hover:text-mint"
            >
              <Plus className="h-4 w-4" /> New document
            </button>
          </div>
        </div>

        <nav aria-label="On this page" className="px-4">
          <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-2 border-t border-line/60 pt-4">
            {SECTIONS.map(({ id, label }, index) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="group inline-flex items-baseline gap-2 rounded-lg border border-line bg-panel/60 px-3 py-1.5 text-sm transition hover:-translate-y-0.5 hover:border-mint"
                >
                  <span className="font-mono text-[10px] text-iris group-hover:text-mint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <nav
        aria-label="Page progress"
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:block"
      >
        <ul className="flex flex-col items-end gap-1">
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className="group flex items-center justify-end gap-3 p-2"
              >
                <span className="pointer-events-none whitespace-nowrap rounded-full border border-line bg-panel px-3 py-1 text-xs opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {label}
                </span>
                <span
                  className={`w-2 rounded-full transition-all ${
                    active === id ? "h-7 bg-mint" : "h-2 bg-haze/50 group-hover:bg-haze"
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

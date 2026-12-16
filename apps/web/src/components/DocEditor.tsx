"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type Quill from "quill";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileCode,
  FileText,
  Link2,
  Maximize2,
  Minimize2,
  Search,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useDocument } from "@/lib/useDocument";
import { toHtml, toLines, toMarkdown } from "@/lib/export";
import { FindBar } from "./FindBar";
import { PresenceList } from "./PresenceList";
import { EditorSkeleton } from "./Skeletons";
import { Toasts, useDocumentToasts, useToasts } from "./Toasts";

const Editor = dynamic(() => import("./Editor").then((mod) => mod.Editor), {
  ssr: false,
  loading: () => <EditorSkeleton />,
});

const WIDE = "(min-width: 1024px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface DocEditorProps {
  slug: string;
}

export function DocEditor({ slug }: DocEditorProps) {
  const { client, snapshot } = useDocument(slug);
  const { toasts, show } = useToasts();
  useDocumentToasts(snapshot, show);
  const [focus, setFocus] = useState(false);
  const [finding, setFinding] = useState(false);
  const [quill, setQuill] = useState<Quill | null>(null);

  // Open by default on wide screens, until the reader chooses.
  const wide = useSyncExternalStore(
    subscribeToWidth,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  const [detailsChoice, setDetailsChoice] = useState<boolean | null>(null);
  const detailsOpen = detailsChoice ?? wide;

  useEffect(() => {
    const find = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "f") {
        event.preventDefault();
        setFinding(true);
      }
    };

    window.addEventListener("keydown", find);
    return () => window.removeEventListener("keydown", find);
  }, []);

  useEffect(() => {
    if (!focus) return;

    const exit = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocus(false);
    };

    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [focus]);

  const text = snapshot.text.trim();
  const words = text ? text.split(/\s+/).length : 0;
  const characters = [...snapshot.text].length;
  const minutes = words ? Math.ceil(words / 220) : 0;
  const lines = client ? toLines(client.getContentsForEditor()) : [];

  async function copy(value: string, message: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      show(message);
    } catch {
      show("Could not copy to the clipboard");
    }
  }

  function download(extension: "txt" | "md" | "html"): void {
    const [content, type] =
      extension === "md"
        ? [toMarkdown(lines), "text/markdown"]
        : extension === "html"
          ? [toHtml(lines, slug), "text/html"]
          : [snapshot.text, "text/plain"];
    const url = URL.createObjectURL(
      new Blob([content], { type: `${type};charset=utf-8` }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `collabx-${slug}.${extension}`;
    link.click();
    URL.revokeObjectURL(url);
    show("Downloaded");
  }

  const offline = snapshot.simulatedOffline;

  return (
    <div className="aurora min-h-screen">
      {/* Makes room for the panel on wide screens; it overlays on narrow ones. */}
      <div
        className={`transition-[padding] duration-300 ${detailsOpen && !focus ? "lg:pr-64" : ""}`}
      >
      <main
        className={`mx-auto flex w-full flex-col gap-5 px-4 py-6 sm:px-6 ${focus ? "max-w-3xl" : "max-w-5xl"}`}
      >
        {focus ? (
          <div className="flex justify-end">
            <Action onClick={() => setFocus(false)} icon={<Minimize2 />}>
              Exit focus (Esc)
            </Action>
          </div>
        ) : (
          <header className="flex flex-col gap-4 border-b border-line pb-4">
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="text-lg font-semibold tracking-tight">
                Collab<span className="text-mint">X</span>
              </Link>
              <Action
                onClick={() => copy(window.location.href, "Copied link")}
                icon={<Link2 />}
                primary
              >
                Copy link
              </Action>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs text-haze">Document</span>
                <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
                  {slug}
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <Action onClick={() => setFinding(true)} icon={<Search />}>
                  Find
                </Action>
                <Action onClick={() => setFocus(true)} icon={<Maximize2 />}>
                  Focus mode
                </Action>
                <Action
                  onClick={() => client?.setSimulatedOffline(!offline)}
                  icon={offline ? <Wifi /> : <WifiOff />}
                  disabled={!client}
                  pressed={offline}
                >
                  {offline ? "Go back online" : "Simulate offline"}
                </Action>
              </div>
            </div>
          </header>
        )}

        {snapshot.lastError && (
          <p
            role="alert"
            className="rounded-xl border border-iris bg-panel px-4 py-3 text-sm"
          >
            {snapshot.lastError}
          </p>
        )}

        <div className="flex min-w-0 flex-col gap-3">
          {finding && (
            <FindBar quill={quill} onClose={() => setFinding(false)} />
          )}
          {client ? (
            <Editor client={client} onReady={setQuill} />
          ) : (
            <EditorSkeleton />
          )}
        </div>
      </main>
      </div>

      {!focus && (
        <SidePanel
          title="Details"
          connected={snapshot.connectionState === "open"}
          open={detailsOpen}
          onToggle={() => setDetailsChoice(!detailsOpen)}
        >
          <PresenceList snapshot={snapshot} />

          <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
            <Stat label="Words" value={words} />
            <Stat label="Characters" value={characters} />
            <Stat label="Reading time" value={`${minutes} min`} />
          </dl>

          <div className="mt-4 flex flex-col items-start gap-2 border-t border-line pt-4">
            <Action
              onClick={() => copy(snapshot.text, "Copied text")}
              icon={<Copy />}
              disabled={!text}
            >
              Copy text
            </Action>
            <Action onClick={() => download("txt")} icon={<Download />} disabled={!text}>
              Export .txt
            </Action>
            <Action onClick={() => download("md")} icon={<FileText />} disabled={!text}>
              Export .md
            </Action>
            <Action onClick={() => download("html")} icon={<FileCode />} disabled={!text}>
              Export .html
            </Action>
          </div>
        </SidePanel>
      )}
      <Toasts toasts={toasts} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between">
      <dt className="text-haze">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Slides off the right edge, leaving a tab to bring it back. */
function SidePanel({
  title,
  connected,
  open,
  onToggle,
  children,
}: {
  title: string;
  connected: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <aside
      className={`fixed inset-y-0 right-0 z-40 w-64 border-l border-line bg-panel transition-transform duration-300 ${
        open ? "translate-x-0 shadow-2xl lg:shadow-none" : "translate-x-full"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="side-panel"
        aria-label={`${open ? "Hide" : "Show"} ${title.toLowerCase()}`}
        className="absolute right-full top-1/2 flex -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl border border-r-0 border-line bg-panel px-1.5 py-3 text-haze transition-colors hover:text-mint"
      >
        {open ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
        {/* Connection state stays visible while the panel is away. */}
        <span
          className={`h-2 w-2 rounded-full ${connected ? "bg-mint" : "bg-haze"}`}
        />
      </button>

      <div id="side-panel" inert={!open} className="h-full overflow-y-auto p-5">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-haze">
          {title}
        </h2>
        {children}
      </div>
    </aside>
  );
}

function Action({
  children,
  icon,
  onClick,
  disabled,
  pressed,
  primary,
}: {
  children: ReactNode;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  primary?: boolean;
}) {
  const style = primary
    ? "border-iris bg-iris text-white hover:brightness-110"
    : pressed
      ? "border-mint bg-mint text-night"
      : "border-line bg-panel hover:border-mint hover:text-mint";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-40 [&_svg]:h-4 [&_svg]:w-4 ${style}`}
    >
      {icon}
      {children}
    </button>
  );
}

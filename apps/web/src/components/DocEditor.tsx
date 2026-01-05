"use client";

import { useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Copy,
  Download,
  Link2,
  Maximize2,
  Minimize2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useDocument } from "@/lib/useDocument";
import { PresenceList } from "./PresenceList";
import { EditorSkeleton } from "./Skeletons";
import { Toasts, useDocumentToasts, useToasts } from "./Toasts";

const Editor = dynamic(() => import("./Editor").then((mod) => mod.Editor), {
  ssr: false,
  loading: () => <EditorSkeleton />,
});

interface DocEditorProps {
  slug: string;
}

export function DocEditor({ slug }: DocEditorProps) {
  const { client, snapshot } = useDocument(slug);
  const { toasts, show } = useToasts();
  useDocumentToasts(snapshot, show);
  const [focus, setFocus] = useState(false);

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

  async function copy(value: string, message: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      show(message);
    } catch {
      show("Could not copy to the clipboard");
    }
  }

  function download(): void {
    const url = URL.createObjectURL(
      new Blob([snapshot.text], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `collabx-${slug}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    show("Downloaded");
  }

  const offline = snapshot.simulatedOffline;

  return (
    <div className="aurora min-h-screen">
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
          <header className="flex flex-col gap-5">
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
              <PresenceList snapshot={snapshot} />
            </div>

            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              <Action
                onClick={() => copy(snapshot.text, "Copied text")}
                icon={<Copy />}
                disabled={!text}
              >
                Copy text
              </Action>
              <Action onClick={download} icon={<Download />} disabled={!text}>
                Download .txt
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

        {client ? <Editor client={client} /> : <EditorSkeleton />}

        <p className="flex justify-end gap-4 text-xs text-haze">
          <span>
            {words} {words === 1 ? "word" : "words"}
          </span>
          <span>
            {characters} {characters === 1 ? "character" : "characters"}
          </span>
        </p>
      </main>
      <Toasts toasts={toasts} />
    </div>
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

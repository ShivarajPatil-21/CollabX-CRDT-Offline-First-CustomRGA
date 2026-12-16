"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";
import {
  createPeers,
  editPeer,
  idBefore,
  other,
  positionAfter,
  sync,
  type PeerId,
  type Peers,
} from "./demo-model";

const SEED = "Weekend trip\n";
const LINES: Array<[PeerId, string]> = [
  ["ava", "- book the train\n"],
  ["ben", "- pack a tent\n"],
  ["ava", "- check the weather\n"],
  ["ben", "- bring snacks\n"],
];
const MAX_LENGTH = 220;

const PEOPLE = {
  ava: { name: "Ava", color: "var(--color-iris)" },
  ben: { name: "Ben", color: "var(--color-mint)" },
} as const;

const TEXT_STYLE =
  "whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-6";

export function LiveDemo() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.3 });

  const [peers, setPeers] = useState<Peers>(() => createPeers(SEED));
  const [, setVersion] = useState(0);
  const [offline, setOffline] = useState(false);
  const [touched, setTouched] = useState(false);
  const [merged, setMerged] = useState(false);
  const script = useRef({ line: 0, char: 0 });

  const render = () => setVersion((version) => version + 1);

  // Simulated typing. Stops for good once the visitor types.
  useEffect(() => {
    if (touched || reduceMotion || !inView) return;

    const timer = setInterval(() => {
      const { line, char } = script.current;
      const [author, sentence] = LINES[line % LINES.length];
      const peer = peers[author];

      if (char === 0 && peer.rga.read().length + sentence.length > MAX_LENGTH) {
        if (offline) return;
        setPeers(createPeers(SEED));
        script.current = { line: 0, char: 0 };
        return;
      }

      // Start a line only once the previous one has arrived.
      if (char === 0 && !offline) sync(peers);

      // Continue after this person's own last character, so offline edits
      // by the two people stay in separate lines.
      const text = peer.rga.read();
      const at =
        (char > 0 ? positionAfter(peer.rga, peer.cursorId) : null) ??
        text.length;
      editPeer(peer, text.slice(0, at) + sentence[char] + text.slice(at));

      script.current =
        char + 1 === sentence.length
          ? { line: line + 1, char: 0 }
          : { line, char: char + 1 };
      render();
    }, 110);

    return () => clearInterval(timer);
  }, [peers, touched, reduceMotion, inView, offline]);

  // Delivery between the two copies, paused while Ben is offline.
  useEffect(() => {
    if (offline) return;

    const timer = setInterval(() => {
      if (peers.ava.outbox.length + peers.ben.outbox.length === 0) return;
      sync(peers);
      render();
    }, 320);

    return () => clearInterval(timer);
  }, [peers, offline]);

  useEffect(() => {
    if (!merged) return;
    const timer = setTimeout(() => setMerged(false), 2500);
    return () => clearTimeout(timer);
  }, [merged]);

  function toggleOffline(): void {
    if (offline) {
      sync(peers);
      setMerged(true);
    } else {
      setMerged(false);
    }

    setOffline(!offline);
  }

  const waiting = peers.ava.outbox.length + peers.ben.outbox.length;

  return (
    <section
      id="demo"
      ref={sectionRef}
      className="mx-auto max-w-4xl scroll-mt-24 px-4 pb-24"
    >
      <h2 className="mb-6 text-center text-3xl font-semibold tracking-tight sm:text-4xl">
        Live test
      </h2>

      <div className="rounded-3xl border border-line bg-panel/60 p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-haze">
            {offline
              ? `Ben is offline. ${waiting} edits waiting to sync.`
              : merged
                ? "Reconnected. Both copies merged."
                : "Two copies of one document. Type in either one."}
          </p>

          <button
            type="button"
            onClick={toggleOffline}
            aria-pressed={offline}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 ${
              offline
                ? "border-mint bg-mint text-night"
                : "border-line hover:border-mint"
            }`}
          >
            {offline ? (
              <Wifi className="h-4 w-4" />
            ) : (
              <WifiOff className="h-4 w-4" />
            )}
            {offline ? "Reconnect Ben" : "Take Ben offline"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(["ava", "ben"] as const).map((id) => (
              <Pane
                key={id}
                id={id}
                peers={peers}
                offline={offline && id === "ben"}
                merged={merged}
                onType={(value) => {
                  setTouched(true);
                  editPeer(peers[id], value);
                  render();
                }}
                onFocus={() => setTouched(true)}
              />
          ))}
        </div>
      </div>
    </section>
  );
}

function Pane({
  id,
  peers,
  offline,
  merged,
  onType,
  onFocus,
}: {
  id: PeerId;
  peers: Peers;
  offline: boolean;
  merged: boolean;
  onType: (value: string) => void;
  onFocus: () => void;
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretId = useRef<string | null>(null);

  const peer = peers[id];
  const text = peer.rga.read();
  const remote = other(id);
  const remoteAt = positionAfter(peer.rga, peers[remote].cursorId);

  // Keep the visitor's caret next to the same character when text arrives.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || document.activeElement !== input) return;
    const position = positionAfter(peer.rga, caretId.current) ?? 0;
    input.setSelectionRange(position, position);
  }, [text, peer]);

  const rememberCaret = () => {
    const input = inputRef.current;
    if (input) caretId.current = idBefore(peer.rga, input.selectionStart);
  };

  return (
    <motion.div
      animate={{ opacity: offline ? 0.75 : 1 }}
      className={`rounded-2xl border bg-night transition-colors ${
        offline
          ? "border-dashed border-haze"
          : merged
            ? "border-mint"
            : "border-line focus-within:border-iris"
      }`}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2 text-xs">
        <span className="flex items-center gap-2 font-medium">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: PEOPLE[id].color }}
          />
          {PEOPLE[id].name}
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={String(offline)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={offline ? "text-haze" : "text-mint"}
          >
            {offline ? "Offline" : "Live"}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="relative min-h-[220px]">
        <div aria-hidden="true" className={TEXT_STYLE}>
          {remoteAt === null ? (
            text
          ) : (
            <>
              {text.slice(0, remoteAt)}
              <span className="relative">
                <span
                  className="absolute -left-px h-5 w-0.5"
                  style={{ background: PEOPLE[remote].color }}
                />
                <span
                  className="absolute -left-px top-5 z-10 rounded-sm px-1 text-[10px] leading-4 text-night"
                  style={{ background: PEOPLE[remote].color }}
                >
                  {PEOPLE[remote].name}
                </span>
              </span>
              {text.slice(remoteAt)}
            </>
          )}
          {"​"}
        </div>
        <textarea
          ref={inputRef}
          value={text}
          maxLength={MAX_LENGTH * 2}
          spellCheck={false}
          aria-label={`${PEOPLE[id].name}'s copy of the document`}
          onFocus={onFocus}
          onSelect={rememberCaret}
          onChange={(event) => {
            const { value, selectionStart } = event.target;
            onType(value);
            caretId.current = idBefore(peer.rga, selectionStart);
          }}
          className={`${TEXT_STYLE} absolute inset-0 h-full w-full resize-none overflow-hidden bg-transparent text-transparent caret-snow outline-none`}
        />
      </div>
    </motion.div>
  );
}

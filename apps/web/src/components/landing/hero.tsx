"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const ENDINGS = ["in real time.", "even offline.", "without conflicts."];

function TypedEnding() {
  const reduceMotion = useReducedMotion();
  const [word, setWord] = useState(0);
  const [length, setLength] = useState(ENDINGS[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;

    const full = ENDINGS[word].length;
    const pause = !deleting && length === full;
    const timer = setTimeout(
      () => {
        if (pause) {
          setDeleting(true);
        } else if (deleting && length === 0) {
          setDeleting(false);
          setWord((word + 1) % ENDINGS.length);
        } else {
          setLength(length + (deleting ? -1 : 1));
        }
      },
      pause ? 1800 : deleting ? 35 : 70,
    );

    return () => clearTimeout(timer);
  }, [word, length, deleting, reduceMotion]);

  return (
    <span className="block min-h-[2.3em] bg-gradient-to-r from-iris to-mint bg-clip-text text-transparent sm:min-h-[1.15em]">
      {ENDINGS[word].slice(0, length)}
      <span aria-hidden="true" className="animate-pulse text-mint">
        |
      </span>
    </span>
  );
}

export function Hero({
  onCreateNew,
  slugInput,
  onSlugChange,
  onJoin,
}: {
  onCreateNew: () => void;
  slugInput: string;
  onSlugChange: (value: string) => void;
  onJoin: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [joining, setJoining] = useState(false);

  return (
    <section className="relative px-4 pb-14 pt-64 text-center sm:pt-52 lg:pt-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-iris/25 blur-[120px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto max-w-3xl"
      >
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
          <span className="sr-only">
            Write together in real time, even offline, without conflicts.
          </span>
          <span aria-hidden="true">
            Write together
            <TypedEnding />
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-haze sm:text-lg">
          Share a link and edit the same document. Drop offline, keep writing,
          and your changes merge when you come back.
        </p>

        <button
          type="button"
          onClick={onCreateNew}
          className="group mt-9 inline-flex h-14 items-center gap-2 rounded-full bg-iris px-8 text-base font-semibold text-white shadow-[0_10px_40px_-8px_var(--color-iris)] transition hover:-translate-y-0.5 hover:brightness-110"
        >
          Start a new document
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>

        <div className="mt-4 min-h-[44px]">
          <AnimatePresence mode="wait" initial={false}>
            {joining ? (
              <motion.form
                key="form"
                onSubmit={onJoin}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex w-full max-w-xs items-center rounded-full border border-line bg-panel p-1"
              >
                <input
                  autoFocus
                  value={slugInput}
                  onChange={(event) => onSlugChange(event.target.value)}
                  placeholder="Document ID"
                  aria-label="Document ID"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-haze/60"
                />
                <button
                  type="submit"
                  disabled={slugInput.trim().length === 0}
                  className="rounded-full bg-line px-4 py-1.5 text-sm font-medium transition hover:bg-iris disabled:pointer-events-none disabled:opacity-40"
                >
                  Join
                </button>
              </motion.form>
            ) : (
              <motion.button
                key="link"
                type="button"
                onClick={() => setJoining(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-2 text-sm text-haze underline underline-offset-4 transition-colors hover:text-mint"
              >
                Join with ID
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    title: "Type",
    text: "Your keystroke lands in your own copy first, with no waiting on the network.",
    art: (
      <>
        <rect x="30" y="22" width="140" height="66" rx="10" className="stroke-line" />
        <path d="M48 44h70M48 58h46" className="stroke-haze" />
        <path d="M100 50v16" className="stroke-iris" strokeWidth="3" />
      </>
    ),
  },
  {
    title: "Sync",
    text: "The change travels to everyone in the document. If you're offline it waits its turn.",
    art: (
      <>
        <rect x="14" y="30" width="54" height="50" rx="10" className="stroke-line" />
        <rect x="132" y="30" width="54" height="50" rx="10" className="stroke-line" />
        <path d="M72 55h56" className="stroke-haze" strokeDasharray="4 6" />
        <circle cx="100" cy="55" r="6" className="fill-mint" />
      </>
    ),
  },
  {
    title: "Merge",
    text: "Each copy applies the same edits by the same rules and arrives at the same text.",
    art: (
      <>
        <path d="M20 26c50 0 50 29 90 29" className="stroke-iris" strokeWidth="2.5" />
        <path d="M20 84c50 0 50-29 90-29" className="stroke-mint" strokeWidth="2.5" />
        <path d="M110 55h56" className="stroke-snow" strokeWidth="2.5" />
        <circle cx="172" cy="55" r="7" className="fill-snow" />
      </>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-5xl scroll-mt-24 px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
        How it works
      </h2>

      <ol className="mt-12 grid gap-5 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -6 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl border border-line bg-panel p-6 transition-colors hover:border-iris"
          >
            <svg viewBox="0 0 200 110" fill="none" aria-hidden="true" className="w-full">
              {step.art}
            </svg>
            <p className="mt-4 text-sm font-medium text-mint">Step {index + 1}</p>
            <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-haze">{step.text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

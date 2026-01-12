"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { faqs } from "@/lib/landing-data";

export function Faqs() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-2xl scroll-mt-24 px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
        Questions
      </h2>

      <div className="mt-10 space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = open === index;

          return (
            <div
              key={faq.question}
              className="rounded-2xl border border-line bg-panel transition-colors hover:border-iris"
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left font-medium"
              >
                {faq.question}
                <Plus
                  className={`h-4 w-4 shrink-0 text-mint transition-transform ${isOpen ? "rotate-45" : ""}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm leading-relaxed text-haze">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

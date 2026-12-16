import { Check } from "lucide-react";

const DIFFERENCES = [
  {
    title: "No offline mode to switch on",
    text: "Your writing goes into your own copy first, so losing the connection doesn't stop you.",
  },
  {
    title: "No version to pick",
    text: "When you reconnect, both sides are merged for you. No “keep mine or theirs” box.",
  },
  {
    title: "No hassle",
    text: "No account and nothing to install. Open a link and write.",
  },
];

const OFFLINE = [
  "Keep typing and deleting",
  "Format text, add headings and checklists",
  "Search your document with find",
  "Copy or export your document",
];

export function Why() {
  return (
    <section id="why" className="mx-auto max-w-5xl scroll-mt-10 px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
        The internet drops. You keep writing.
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-haze">
        CollabX treats being offline as a normal part of writing, not as an
        error.
      </p>

      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <ul className="space-y-3">
          {DIFFERENCES.map((item) => (
            <li
              key={item.title}
              className="rounded-2xl border border-line bg-panel p-5 transition hover:translate-x-1 hover:border-iris"
            >
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-haze">
                {item.text}
              </p>
            </li>
          ))}
        </ul>

        <div className="rounded-3xl border border-mint/50 bg-mint/5 p-7">
          <h3 className="text-xl font-semibold">While you&apos;re offline</h3>
          <ul className="mt-5 space-y-4">
            {OFFLINE.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="rounded-full bg-mint p-1 text-night">
                  <Check className="h-3.5 w-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-haze">
            Keep the document tab open. Opening or reloading a page still needs
            a connection, and you&apos;ll see other people&apos;s changes once
            you&apos;re back.
          </p>
        </div>
      </div>
    </section>
  );
}

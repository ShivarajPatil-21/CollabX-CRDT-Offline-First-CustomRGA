const STEPS = [
  {
    title: "Open a document",
    text: "Press “Start a new document”. It gets its own short ID.",
  },
  {
    title: "Share the link",
    text: "Use “Copy link” and send it to whoever should write with you.",
  },
  {
    title: "Write together",
    text: "See each other's cursors and changes as you type.",
  },
  {
    title: "Carry on offline",
    text: "Train, tunnel or bad Wi-Fi: keep going and it syncs afterwards.",
  },
];

export function GettingStarted() {
  return (
    <section id="start" className="mx-auto max-w-3xl scroll-mt-10 px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
        Getting started
      </h2>

      <ol className="mt-12 space-y-8 border-l border-line pl-8">
        {STEPS.map((step, index) => (
          <li key={step.title} className="group relative">
            <span className="absolute -left-12 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-night text-sm font-semibold transition-colors group-hover:border-mint group-hover:bg-mint group-hover:text-night">
              {index + 1}
            </span>
            <h3 className="text-xl font-semibold">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-haze">
              {step.text}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

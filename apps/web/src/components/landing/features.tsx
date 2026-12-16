import { features } from "@/lib/landing-data";

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-5xl scroll-mt-24 px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">
        Features
      </h2>

      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ title, description, icon: Icon }) => (
          <li
            key={title}
            className="group rounded-3xl border border-line bg-gradient-to-br from-panel to-night p-7 transition duration-300 hover:-translate-y-1 hover:border-mint"
          >
            <span className="inline-flex rounded-2xl bg-line p-3 text-mint transition-colors group-hover:bg-mint group-hover:text-night">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-haze">{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

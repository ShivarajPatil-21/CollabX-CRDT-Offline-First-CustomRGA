import { Github, Mail } from "lucide-react";
import { CONTACT_EMAIL, REPO_URL } from "@/lib/landing-data";

export function CallToAction({ onCreateNew }: { onCreateNew: () => void }) {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-5xl rounded-[2rem] bg-gradient-to-br from-iris to-[#4b2fd6] px-6 py-16 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          A blank page is one click away.
        </h2>
        <button
          type="button"
          onClick={onCreateNew}
          className="mt-7 rounded-full bg-white px-8 py-3.5 font-semibold text-night transition hover:-translate-y-0.5 hover:bg-mint"
        >
          Start a new document
        </button>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-haze sm:flex-row">
        <p>© 2026 CollabX</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 transition-colors hover:text-mint"
          >
            <Github className="h-4 w-4" /> GitHub
          </a>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center gap-2 transition-colors hover:text-mint"
          >
            <Mail className="h-4 w-4" /> {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
}

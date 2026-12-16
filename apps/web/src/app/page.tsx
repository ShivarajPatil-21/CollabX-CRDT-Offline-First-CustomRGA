"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { LandingNav } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { LiveDemo } from "@/components/landing/live-demo";
import { Why } from "@/components/landing/why";
import { GettingStarted } from "@/components/landing/getting-started";
import { Logic } from "@/components/landing/logic";
import { Features } from "@/components/landing/features";
import { Faqs } from "@/components/landing/faqs";
import { CallToAction, Footer } from "@/components/landing/footer";

export default function HomePage() {
  const router = useRouter();

  const [slugInput, setSlugInput] = useState("");

  function createNew(): void {
    const slug = crypto.randomUUID().slice(0, 8);
    router.push(`/doc/${slug}`);
  }

  function joinExisting(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const slug = slugInput.trim();

    if (slug) router.push(`/doc/${slug}`);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="aurora min-h-screen overflow-x-clip">
        <LandingNav onCreateNew={createNew} />
        <main>
          <Hero
            onCreateNew={createNew}
            slugInput={slugInput}
            onSlugChange={setSlugInput}
            onJoin={joinExisting}
          />
          <LiveDemo />
          <Why />
          <GettingStarted />
          <Logic />
          <Features />
          <Faqs />
          <CallToAction onCreateNew={createNew} />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

import type { LucideIcon } from "lucide-react";
import { Database, GitMerge, MousePointer2, WifiOff } from "lucide-react";

export const REPO_URL =
  "https://github.com/ShivarajPatil-21/CRBT-Offline-First-CustomRGA";

export const CONTACT_EMAIL = "patilshivaraj65@gmail.com";

export const SECTIONS = [
  { id: "demo", label: "Playground" },
  { id: "how", label: "Under the hood" },
  { id: "features", label: "What you get" },
  { id: "faq", label: "Answers" },
];

export type Feature = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export const features: Feature[] = [
  {
    title: "Custom sequence CRDT",
    description:
      "An RGA variant gives every character its own identity, so edits are placed by what they follow, not by a position number that can shift.",
    icon: GitMerge,
  },
  {
    title: "Offline-first",
    description:
      "Edits apply in your browser first. Lose the connection and keep typing; they queue locally and are sent when you're back.",
    icon: WifiOff,
  },
  {
    title: "Live cursors",
    description:
      "Every collaborator gets a name and a colour, so you can see where each person is working.",
    icon: MousePointer2,
  },
  {
    title: "Persistence",
    description:
      "Your browser keeps a copy in IndexedDB. The server stores operations and snapshots in PostgreSQL.",
    icon: Database,
  },
];

export type Faq = { question: string; answer: string };

export const faqs: Faq[] = [
  {
    question: "Do I need an account?",
    answer:
      "No. Start a new document and you are in a shareable document right away.",
  },
  {
    question: "What happens if I lose my connection?",
    answer:
      "Keep typing. Your edits are queued in the browser and sent automatically when you reconnect.",
  },
  {
    question: "What if two people edit the same spot?",
    answer:
      "Both edits are kept. The CRDT orders them the same way on every copy, so everyone ends up with the same document.",
  },
  {
    question: "How do I share a document?",
    answer:
      "Copy the link from the document page. Anyone who opens it joins the same document.",
  },
  {
    question: "Where is the source code?",
    answer: "On GitHub. The link is at the bottom of this page.",
  },
];

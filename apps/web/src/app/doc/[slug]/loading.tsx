import { EditorSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="aurora min-h-screen">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6">
        <div className="h-24 w-56 animate-pulse rounded-2xl bg-panel" />
        <EditorSkeleton />
      </main>
    </div>
  );
}

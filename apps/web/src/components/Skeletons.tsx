export function EditorSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading editor"
      className="animate-pulse rounded-3xl border border-line bg-panel"
    >
      <div className="h-12 border-b border-line" />
      <div className="min-h-[60vh] space-y-4 p-8">
        <div className="h-4 w-2/3 rounded-full bg-line" />
        <div className="h-4 w-5/6 rounded-full bg-line" />
        <div className="h-4 w-1/2 rounded-full bg-line" />
      </div>
    </div>
  );
}

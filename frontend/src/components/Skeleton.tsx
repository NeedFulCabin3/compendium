export default function Skeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="border border-line bg-stone p-6 space-y-4">
      <div className="h-5 w-1/3 bg-line/60" />
      <div className="h-3 w-2/3 bg-line/40" />
      <div className="space-y-3 pt-2">
        {Array.from({ length: lines }).map((_, idx) => (
          <div key={idx} className="h-10 w-full border border-line/70 bg-paper/70" />
        ))}
      </div>
    </div>
  );
}
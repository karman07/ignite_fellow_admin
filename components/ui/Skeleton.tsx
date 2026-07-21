export function SkeletonBar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-full bg-slate-100 ${className}`} />;
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 ${className}`}>
      <div className="animate-pulse h-3 w-1/3 rounded-full bg-slate-100" />
      <div className="animate-pulse h-4 w-2/3 rounded-full bg-slate-100" />
      <div className="animate-pulse h-3 w-full rounded-full bg-slate-100" />
    </div>
  );
}

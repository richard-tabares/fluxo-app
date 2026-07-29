export function StatusBadge({ status, labels, dot }) {
  const config = labels?.[status];
  if (!config) return <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600">{status}</span>;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium ${config.color}`}>
      {dot !== false && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />}
      {config.label}
    </span>
  );
}

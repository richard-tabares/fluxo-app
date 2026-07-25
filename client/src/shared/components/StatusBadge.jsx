export function StatusBadge({ status, labels }) {
  const config = labels?.[status];
  if (!config) return <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100">{status}</span>;

  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

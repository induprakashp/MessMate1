const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-purple-50 text-purple-700 border-purple-200',
  Resolved: 'bg-primary-light text-primary-dark border-primary/25',
  Rejected: 'bg-red-50 text-danger border-red-200',
};

export default function ComplaintStatusBadge({ status }) {
  const classes = STATUS_STYLES[status] || 'bg-gray-100 text-muted border-gray-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${classes}`}
    >
      {status}
    </span>
  );
}

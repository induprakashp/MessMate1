export default function DashboardStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'green',
  onClick,
}) {
  const toneStyles = {
    green: 'bg-primary-light text-primary',
    orange: 'bg-amber-50 text-accent',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-danger',
    gray: 'bg-gray-100 text-muted',
  };

  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card flex items-start justify-between gap-4 text-left transition ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:border-primary/30' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
        <p className="mt-2 text-2xl font-bold text-ink sm:text-3xl">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
      </div>
      {Icon && (
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            toneStyles[tone] || toneStyles.green
          }`}
        >
          <Icon size={22} />
        </div>
      )}
    </Component>
  );
}

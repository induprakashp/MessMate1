export default function FilterDropdown({ label, value, onChange, options = [], className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-field bg-white"
      >
        {options.map((opt) => {
          const optValue = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}

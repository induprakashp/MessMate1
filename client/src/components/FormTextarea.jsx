export default function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  rows = 4,
  error,
  required = false,
  maxLength,
  helperText,
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        {label && (
          <label htmlFor={name} className="block text-sm font-medium text-ink">
            {label} {required && <span className="text-danger">*</span>}
          </label>
        )}
        {maxLength && (
          <span className="text-xs text-muted">
            {String(value || '').length}/{maxLength}
          </span>
        )}
      </div>
      <textarea
        id={name}
        name={name}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        required={required}
        className={`input-field resize-y ${
          error ? 'border-danger focus:border-danger focus:ring-danger/20' : ''
        }`}
      />
      {error && <p className="mt-1 text-xs font-medium text-danger">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-muted">{helperText}</p>}
    </div>
  );
}

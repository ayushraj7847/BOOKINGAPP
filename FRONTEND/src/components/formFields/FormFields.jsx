export const FormField = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  required = false,
  autoComplete,
  readOnly = false,
  helperText,
}) => {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-forest"
      >
        {label}
        {required && <span className="text-evergreen ml-1">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        readOnly={readOnly}
        className={`w-full rounded-xl bg-white px-4 py-3 text-sm text-forest placeholder:text-forest/40 border transition-colors focus:outline-none ${
          error
            ? "border-red-400 focus:border-red-500"
            : "border-black/[0.09] focus:border-evergreen"
        } ${readOnly ? "bg-cream/60 text-forest/70 cursor-not-allowed" : ""}`}
      />
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-forest/55">{helperText}</p>
      )}
    </div>
  );
};

export const TextareaField = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  rows = 4,
}) => {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-forest">
        {label}
      </label>
      <textarea
        id={id}
        name={id}
        rows={rows}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl bg-white px-4 py-3 text-sm text-forest placeholder:text-forest/40 border transition-colors focus:outline-none ${
          error
            ? "border-red-400 focus:border-red-500"
            : "border-black/[0.09] focus:border-evergreen"
        }`}
      />
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
};

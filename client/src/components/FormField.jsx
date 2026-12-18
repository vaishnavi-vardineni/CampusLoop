// Label + input + error message. Use as="textarea" or as="select" (pass <option>s as children).
export default function FormField({ label, name, error, hint, as = 'input', children, ...props }) {
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : undefined;
  const common = { id, name, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy, ...props };
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {as === 'select' && <select {...common}>{children}</select>}
      {as === 'textarea' && <textarea {...common} />}
      {as === 'input' && <input {...common} />}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error-text" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

export function FormField({ label, error, help, name, ...props }) {
  return (
    <div className="form-field">
      <label htmlFor={name}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${name}-error` : help ? `${name}-help` : undefined
        }
        {...props}
      />
      {help && (
        <span className="help" id={`${name}-help`}>
          {help}
        </span>
      )}
      {error && (
        <span className="field-error" id={`${name}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}

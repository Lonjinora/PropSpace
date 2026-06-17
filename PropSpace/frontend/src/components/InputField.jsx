/**
 * Reusable labeled input with inline validation error display.
 */
export default function InputField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  required = false,
  as = 'input',
  options = [],
  ...rest
}) {
  const id = `field-${name}`;
  const invalid = Boolean(error);

  return (
    <div className="field">
      {label && (
        <label htmlFor={id} className="field__label">
          {label} {required && <span className="field__required">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`field__control ${invalid ? 'field__control--error' : ''}`}
          rows={5}
          {...rest}
        />
      ) : as === 'select' ? (
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          className={`field__control ${invalid ? 'field__control--error' : ''}`}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`field__control ${invalid ? 'field__control--error' : ''}`}
          {...rest}
        />
      )}

      {invalid && <span className="field__error">{error}</span>}
    </div>
  );
}

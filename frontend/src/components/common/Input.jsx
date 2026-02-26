const Input = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder = "",
  disabled = false,
  autoComplete,
}) => (
  <div className="form-group">
    {label ? <label htmlFor={id}>{label}</label> : null}
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete={autoComplete}
    />
  </div>
);

export default Input;


const Button = ({
  type = "button",
  children,
  onClick,
  disabled = false,
  variant = "primary",
  fullWidth = false,
}) => {
  const className = `btn btn-${variant} ${fullWidth ? "btn-full" : ""}`;

  return (
    <button type={type} className={className.trim()} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
};

export default Button;


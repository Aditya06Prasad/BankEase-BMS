const Button = ({
  text,
  type = "button",
  onClick,
  fullWidth = false,
  variant = "primary",
  disabled = false,
}) => {
  const baseStyle =
    "text-white py-3 px-4 rounded-lg font-semibold transition duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

  const widthStyle = fullWidth ? "w-full" : "w-auto";

  const variantStyle =
    variant === "danger"
      ? "bg-red-500 hover:bg-red-600"
      : variant === "secondary"
        ? "bg-slate-600 hover:bg-slate-700"
        : "bg-blue-600 hover:bg-blue-700";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${widthStyle} ${variantStyle}`}
    >
      {text}
    </button>
  );
};

export default Button;

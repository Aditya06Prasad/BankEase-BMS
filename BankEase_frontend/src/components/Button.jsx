const Button = ({
  text,
  type = "button",
  onClick,
  fullWidth = false,
  variant = "primary",
  disabled = false,
}) => {
  const baseStyle =
    "py-3 px-4 rounded-lg font-semibold transition duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed";

  const widthStyle = fullWidth ? "w-full" : "w-auto";

  const variantStyle =
    variant === "danger"
      ? "bg-red-500 hover:bg-red-600 text-white"
      : variant === "secondary"
        ? "bg-[#D1FAE5] hover:bg-[#a7f3d0] text-[#16382D]"
        : "bg-[#059669] hover:bg-[#047857] text-white";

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

const InputField = ({
  label,
  type = "text",
  id,
  placeholder,
  value,
  onChange,
  required = false,
  maxLength,
  inputMode,
}) => {
  return (
    <div className="mb-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#16382D] mb-2"
      >
        {label}
      </label>

      <input
        type={type}
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        maxLength={maxLength}
        inputMode={inputMode}
        className="w-full bg-white text-[#16382D] border border-emerald-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#059669] focus:border-[#059669]"
      />
    </div>
  );
};

export default InputField;

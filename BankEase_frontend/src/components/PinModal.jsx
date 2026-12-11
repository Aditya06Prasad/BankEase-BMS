import { useState } from "react";
import Button from "./Button";
import { FaLock } from "react-icons/fa";

const PinModal = ({
  onClose,
  onConfirm,
  hasPin = true,
  loading = false,
  externalError = "",
}) => {
  const [pin, setPin] = useState("");
  const [localError, setLocalError] = useState("");

  const handleConfirm = () => {
    if (pin.length !== 4) {
      setLocalError("Please enter a valid 4-digit PIN.");
      return;
    }
    setLocalError("");
    onConfirm?.(pin);
  };

  const errorMessage = localError || externalError;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 border border-emerald-100">
        <div className="flex justify-center mb-4">
          <div className="bg-[#D1FAE5] p-4 rounded-full">
            <FaLock className="text-[#059669] text-2xl" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-[#16382D]">
          {hasPin ? "Enter Transaction PIN" : "Create Transaction PIN"}
        </h2>

        <p className="text-[#16382D]/70 text-center mt-2 mb-6">
          {hasPin
            ? "Please enter your 4-digit PIN to confirm this transaction."
            : "First-time setup: enter a 4-digit PIN to secure your transactions."}
        </p>

        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          placeholder="••••"
          value={pin}
          onChange={(e) => {
            const value = e.target.value;
            if (/^\d*$/.test(value)) {
              setPin(value);
              setLocalError("");
            }
          }}
          className="w-full border border-emerald-200 text-[#16382D] rounded-lg px-4 py-3 text-center text-2xl tracking-[12px] focus:outline-none focus:ring-2 focus:ring-[#059669]"
        />

        {errorMessage && (
          <p className="mt-3 text-sm text-red-600 text-center">
            {errorMessage}
          </p>
        )}

        <div className="flex gap-4 mt-6">
          <Button
            text="Cancel"
            variant="danger"
            fullWidth
            disabled={loading}
            onClick={onClose}
          />

          <Button
            text={loading ? "Processing..." : "Confirm"}
            onClick={handleConfirm}
            disabled={loading}
            fullWidth
          />
        </div>
      </div>
    </div>
  );
};

export default PinModal;

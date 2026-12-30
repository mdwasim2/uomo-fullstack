import { FiMinus, FiPlus } from "react-icons/fi";

const buttonClass =
  "flex w-10 items-center justify-center text-head hover:text-red disabled:cursor-not-allowed disabled:text-second disabled:opacity-40";

const QuantityInput = ({ value, max, onChange, label, large }) => (
  <div
    role="group"
    aria-label={`Quantity of ${label}`}
    className={`inline-flex border border-[#8c8c8c] ${large ? "h-12" : "h-10"}`}
  >
    <button
      type="button"
      aria-label="One less"
      disabled={value <= 1}
      onClick={() => onChange(value - 1)}
      className={buttonClass}
    >
      <FiMinus size={16} />
    </button>
    <output className="flex w-8 items-center justify-center tabular-nums texts_14_medium text-head">
      {value}
    </output>
    <button
      type="button"
      aria-label="One more"
      disabled={value >= (max ?? 999)}
      onClick={() => onChange(value + 1)}
      className={buttonClass}
    >
      <FiPlus size={16} />
    </button>
  </div>
);

export default QuantityInput;

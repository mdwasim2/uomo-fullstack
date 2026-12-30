import { useId } from "react";
import { FiChevronDown } from "react-icons/fi";

/**
 * A labeled input, select or textarea. Works with react-hook-form's register
 * and with plain value/onChange.
 */
const Field = ({
  label,
  error,
  hint,
  as: Control = "input",
  className = "",
  required,
  children,
  ...props
}) => {
  const id = useId();
  const note = error || hint;

  return (
    <div className={className}>
      <div className="field">
        <Control
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={note ? `${id}-note` : undefined}
          aria-required={required || undefined}
          {...props}
        >
          {children}
        </Control>
        <label htmlFor={id}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
        {Control === "select" && (
          <FiChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
          />
        )}
      </div>
      {note && (
        <p
          id={`${id}-note`}
          className={`pt-1 texts_13_regular ${error ? "text-red" : "text-second"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
};

export default Field;

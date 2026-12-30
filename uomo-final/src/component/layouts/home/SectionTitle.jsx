/** Centered section heading: the last word is bold, as in the Uomo logo type. */
const SectionTitle = ({ children, className = "" }) => {
  const words = String(children || "")
    .trim()
    .split(/\s+/);
  const last = words.pop();
  if (!last) return null;

  return (
    <h2
      className={`head_35_regular text-center font-medium! uppercase leading-tight text-head ${className}`}
    >
      {words.join(" ")}{" "}
      <span className={words.length ? "font-bold" : ""}>{last}</span>
    </h2>
  );
};

export default SectionTitle;

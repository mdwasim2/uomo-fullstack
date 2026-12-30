import { FaStar } from "react-icons/fa6";

const Stars = ({ value = 0, size = 14 }) => (
  <span
    role="img"
    aria-label={`${value} out of 5 stars`}
    className="inline-flex gap-0.5"
  >
    {[1, 2, 3, 4, 5].map((star) => (
      <FaStar
        key={star}
        size={size}
        aria-hidden="true"
        className={star <= Math.round(value) ? "text-[#f5b301]" : "text-footer"}
      />
    ))}
  </span>
);

export default Stars;

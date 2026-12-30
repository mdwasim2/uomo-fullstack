import { Link } from "react-router-dom";

// Text link with a short underline that grows to full width on hover
const UnderlineLink = ({ to, children, light = false, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className={`group/link relative inline-block pb-0.5 texts_14_medium uppercase ${light ? "text-white" : "text-head"}`}
  >
    {children}
    <span
      aria-hidden="true"
      className={`absolute bottom-0 left-0 h-0.5 w-[65%] transition-[width] duration-300 group-hover/link:w-full ${light ? "bg-white" : "bg-head"}`}
    />
  </Link>
);

export default UnderlineLink;

import { Link } from "react-router-dom";

// Text link with a short underline that grows to full width on hover
const UnderlineLink = ({ to, children, light = false, onClick }) => (
  <Link
    to={to || "/shop"}
    onClick={onClick}
    className={`group/link relative inline-block pb-0.5 texts_14_medium uppercase ${light ? "text-white outline-white" : "text-head"}`}
  >
    {children}
    <span
      aria-hidden="true"
      className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-[0.65] transition-transform duration-300 group-hover/link:scale-x-100 ${light ? "bg-white" : "bg-head"}`}
    />
  </Link>
);

export default UnderlineLink;

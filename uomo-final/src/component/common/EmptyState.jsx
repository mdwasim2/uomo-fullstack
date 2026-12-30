import { Link } from "react-router-dom";

/** What a page shows when it has nothing to list, with a way forward. */
const EmptyState = ({ title, text, to, action, onAction }) => (
  <div className="mx-auto max-w-[480px] py-16 text-center lg:py-24">
    <p className="head_26_medium text-head">{title}</p>
    {text && <p className="pt-2 texts_16_regular text-second">{text}</p>}
    {to && (
      <Link to={to} className="btn mt-8">
        {action}
      </Link>
    )}
    {onAction && (
      <button type="button" onClick={onAction} className="btn mt-8">
        {action}
      </button>
    )}
  </div>
);

export default EmptyState;

import { Fragment } from "react";
import { Link } from "react-router-dom";

/** items: [label, path] for each level below Home; the last one has no path. */
const Breadcrumbs = ({ items }) => (
  <nav aria-label="Breadcrumb" className="min-w-0 texts_14_regular text-second">
    <ol className="flex flex-wrap gap-x-2">
      <li>
        <Link to="/" className="hover:text-head">
          Home
        </Link>
      </li>
      {items.map(([label, path], index) => (
        <Fragment key={label}>
          <li aria-hidden="true">/</li>
          <li aria-current={index === items.length - 1 ? "page" : undefined}>
            {path ? (
              <Link to={path} className="hover:text-head">
                {label}
              </Link>
            ) : (
              <span className="text-head">{label}</span>
            )}
          </li>
        </Fragment>
      ))}
    </ol>
  </nav>
);

export default Breadcrumbs;

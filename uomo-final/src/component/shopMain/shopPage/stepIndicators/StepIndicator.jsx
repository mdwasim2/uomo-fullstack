import { Link } from "react-router-dom";

const STEPS = [
  ["Cart", "/cart"],
  ["Checkout", "/cart/shoping-and-checkout"],
  ["Confirmation", null],
];

/** Where someone is on the way to an order; finished steps can be reopened. */
const StepIndicator = ({ current }) => (
  <ol className="mb-8 grid grid-cols-3 border-b border-footer lg:mb-10">
    {STEPS.map(([label, path], index) => {
      const canGoBack = index < current && current < 2;
      return (
        <li
          key={label}
          aria-current={index === current ? "step" : undefined}
          className={`-mb-px border-b-2 pb-3 texts_16_medium lg:pb-4 ${index <= current ? "border-head" : "border-transparent"} ${index === current ? "text-head" : "text-second"}`}
        >
          <span className="mr-2 tabular-nums max-sm:hidden">0{index + 1}</span>
          {canGoBack ? (
            <Link to={path} className="hover:text-head">
              {label}
            </Link>
          ) : (
            label
          )}
        </li>
      );
    })}
  </ol>
);

export default StepIndicator;

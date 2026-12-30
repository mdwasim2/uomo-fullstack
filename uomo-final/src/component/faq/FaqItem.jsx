import { FiPlus } from "react-icons/fi";

const FaqItem = ({ question, answer }) => (
  <details className="group border-b border-footer open:border-head">
    <summary className="flex list-none items-center justify-between gap-4 py-5 texts_16_medium text-head [&::-webkit-details-marker]:hidden">
      {question}
      <FiPlus
        size={18}
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-open:rotate-45"
      />
    </summary>
    <p className="max-w-[760px] whitespace-pre-line pb-8 leading-7! texts_16_regular text-head">
      {answer}
    </p>
  </details>
);

export default FaqItem;

import { fetchFaqs } from "@/api/serverFetch";
import EmptyState from "@/component/common/EmptyState";
import JsonLd from "@/component/common/JsonLd";
import RichPage from "@/component/common/RichPage";
import FaqItem from "@/component/faq/FaqItem";
import UnderlineLink from "@/component/layouts/home/UnderlineLink";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Frequently asked questions",
  description: "Answers about ordering, delivery, payment and returns.",
  path: "/faq",
});

const Page = async () => {
  const faqs = await fetchFaqs();
  const groups = [...new Set(faqs.map((item) => item.group || ""))];

  return (
    <RichPage title="Frequently asked questions">
      {faqs.length === 0 ? (
        <EmptyState
          title="No answers here yet"
          text="Send us your question and we will get back to you."
          to="/contact"
          action="Contact us"
        />
      ) : (
        <>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            }}
          />
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group}>
                {group && (
                  <h2 className="head_26_medium pb-2 text-head">{group}</h2>
                )}
                {faqs
                  .filter((item) => (item.group || "") === group)
                  .map((item) => (
                    <FaqItem
                      key={item._id}
                      question={item.question}
                      answer={item.answer}
                    />
                  ))}
              </section>
            ))}
          </div>
          <p className="flex flex-wrap gap-x-4 pt-12 texts_16_regular text-head">
            Something else on your mind?
            <UnderlineLink to="/contact">Contact us</UnderlineLink>
          </p>
        </>
      )}
    </RichPage>
  );
};

export default Page;

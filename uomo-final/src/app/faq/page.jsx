import { fetchBuiltInPage, fetchFaqs } from "@/api/serverFetch";
import Container from "@/component/common/Container";
import EmptyState from "@/component/common/EmptyState";
import JsonLd from "@/component/common/JsonLd";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import FaqItem from "@/component/faq/FaqItem";
import UnderlineLink from "@/component/layouts/home/UnderlineLink";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("faq");

const Page = async () => {
  const [faqs, page] = await Promise.all([
    fetchFaqs(),
    fetchBuiltInPage("faq"),
  ]);
  const groups = [...new Set(faqs.map((item) => item.group || ""))];

  return (
    <>
      <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
        <div className={page?.banner?.image ? "" : "mx-auto max-w-[760px]"}>
          <PageHeader page={page} slug="faq" className="pb-6 lg:pb-10" />
        </div>
        <div className="mx-auto max-w-[760px]">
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
        </div>
      </Container>
      <PageSections page={page} />
    </>
  );
};

export default Page;

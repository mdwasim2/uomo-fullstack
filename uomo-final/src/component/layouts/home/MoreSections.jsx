import { Link } from "react-router-dom";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import NewsletterForm from "@/component/common/NewsletterForm";
import FaqItem from "@/component/faq/FaqItem";
import PostCard from "@/component/journal/blogPost/PostCard";
import Stars from "@/component/reviews/Stars";
import { productPath } from "@/lib/product";
import SectionTitle from "./SectionTitle";
import UnderlineLink from "./UnderlineLink";

const Section = ({ title, className = "", children }) => (
  <section className={`mt-12 lg:mt-24 ${className}`}>
    <Container>
      <SectionTitle className="pb-5 lg:pb-7">{title}</SectionTitle>
      {children}
    </Container>
  </section>
);

export const ImageText = ({ settings, alts }) => {
  const { image, title, text, imageSide, buttonLabel, buttonUrl } = settings;
  if (!image && !title && !text) return null;

  return (
    <section className="mt-12 lg:mt-24">
      <Container className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <Images
          imgSrc={image}
          imgAlt={alts[image]}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={`aspect-[4/3] w-full bg-secondbg object-cover ${imageSide === "right" ? "lg:order-2" : ""}`}
        />
        <div className="max-w-[520px]">
          <h2 className="head_35_bold leading-tight text-head">{title}</h2>
          <p className="whitespace-pre-line pb-6 pt-4 leading-7! texts_16_regular text-head">
            {text}
          </p>
          {buttonLabel && (
            <UnderlineLink to={buttonUrl}>{buttonLabel}</UnderlineLink>
          )}
        </div>
      </Container>
    </section>
  );
};

/** The API cleans this HTML when it is saved. */
export const RichText = ({ settings }) =>
  (settings.html || settings.title) && (
    <Section title={settings.title}>
      <div
        className="rich_text mx-auto max-w-[760px] text-head"
        dangerouslySetInnerHTML={{ __html: settings.html || "" }}
      />
    </Section>
  );

/** Reviews left by customers; hidden until there are some. */
export const Reviews = ({ settings, data }) =>
  data?.length > 0 && (
    <Section title={settings.title}>
      <div className="grid gap-4 md:grid-cols-3 lg:gap-7.5">
        {data.map((review) => (
          <figure
            key={review._id}
            className="flex flex-col border border-footer p-6 lg:p-8"
          >
            <Stars value={review.rating} />
            <blockquote className="line-clamp-6 py-4 leading-7! texts_16_regular text-head">
              {review.comment}
            </blockquote>
            <figcaption className="mt-auto texts_14_medium text-head">
              {review.reviewerName}
              {review.product && (
                <Link
                  to={productPath(review.product)}
                  className="block font-normal text-second underline underline-offset-4 hover:text-head"
                >
                  {review.product.name}
                </Link>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );

/** Quotes picked by the store, unlike Reviews, which customers leave. */
export const Testimonials = ({ settings, alts }) => {
  const items = (settings.items || []).filter((item) => item.quote);
  return (
    items.length > 0 && (
      <Section title={settings.title}>
        <div
          className={`grid gap-4 lg:gap-7.5 ${items.length === 1 ? "mx-auto max-w-[760px]" : items.length % 3 ? "md:grid-cols-2" : "md:grid-cols-3"}`}
        >
          {items.map((item, index) => (
            <figure
              key={item.name + index}
              className="flex flex-col border border-footer p-6 lg:p-8"
            >
              {item.rating > 0 && <Stars value={item.rating} />}
              <blockquote className="whitespace-pre-line py-4 leading-7! texts_16_regular text-head">
                {item.quote}
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 texts_14_medium text-head">
                {item.image && (
                  <Images
                    imgSrc={item.image}
                    imgAlt={alts[item.image]}
                    sizes="48px"
                    className="h-12 w-12 rounded-full bg-secondbg object-cover"
                  />
                )}
                <span>
                  {item.name}
                  {item.detail && (
                    <span className="block font-normal text-second">
                      {item.detail}
                    </span>
                  )}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
    )
  );
};

export const Stats = ({ settings }) => {
  const items = (settings.items || []).filter((item) => item.value);
  return (
    items.length > 0 && (
      <Section title={settings.title}>
        <dl className="flex flex-wrap justify-center gap-x-7.5 gap-y-10">
          {items.map((item, index) => (
            <div
              key={item.label + index}
              className="flex min-w-[140px] flex-1 basis-[160px] flex-col-reverse text-center"
            >
              <dt className="texts_16_regular text-second">{item.label}</dt>
              <dd className="head_70_bold tabular-nums text-head">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    )
  );
};

export const Journal = ({ settings, data }) =>
  data?.length > 0 && (
    <Section title={settings.title}>
      <div className="grid gap-x-7.5 gap-y-10 md:grid-cols-3">
        {data.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </Section>
  );

export const Faq = ({ settings, data }) =>
  data?.length > 0 && (
    <Section title={settings.title}>
      <div className="mx-auto max-w-[930px]">
        {data.map((item) => (
          <FaqItem
            key={item._id}
            question={item.question}
            answer={item.answer}
          />
        ))}
        <p className="pt-8 text-center">
          <UnderlineLink to="/faq">All questions</UnderlineLink>
        </p>
      </div>
    </Section>
  );

export const Partners = ({ settings, data }) =>
  data?.length > 0 && (
    <Section title={settings.title}>
      <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
        {data.map((partner) => (
          <li key={partner._id}>
            <Images
              imgSrc={partner.logoUrl}
              imgAlt={partner.name}
              sizes="140px"
              className="h-14 w-auto max-w-[140px] object-contain"
            />
          </li>
        ))}
      </ul>
    </Section>
  );

export const Newsletter = ({ settings }) => (
  <section className="mt-12 bg-secondbg py-12 lg:mt-24 lg:py-20">
    <Container>
      <SectionTitle>{settings.title}</SectionTitle>
      {settings.text && (
        <p className="pt-2 text-center texts_16_regular text-second">
          {settings.text}
        </p>
      )}
      <div className="mx-auto max-w-[520px] pt-6">
        <NewsletterForm source="home-section" />
      </div>
    </Container>
  </section>
);

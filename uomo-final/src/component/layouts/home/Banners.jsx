import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import UnderlineLink from "./UnderlineLink";

const COLUMNS = {
  1: "",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
};

const Banners = ({ settings, alts }) => {
  const items = (settings.items || []).filter(
    (item) => item.image || item.title,
  );
  if (!items.length) return null;

  return (
    <section className="mt-12 lg:mt-24">
      <Container>
        <div
          className={`grid gap-4 lg:gap-7.5 ${COLUMNS[items.length] || COLUMNS[3]}`}
        >
          {items.map((item, index) => {
            const isLight = item.textColor === "light";
            const color = isLight ? "text-white" : "text-head";
            return (
              <div
                key={item.title + index}
                className={`relative overflow-hidden ${items.length === 3 ? "aspect-[4/5]" : items.length === 1 ? "aspect-[690/398] md:aspect-[3/1]" : "aspect-[690/398]"} ${isLight ? "bg-head" : "bg-secondbg"}`}
              >
                <Images
                  imgSrc={item.image}
                  imgAlt={alts[item.image]}
                  sizes={
                    items.length === 1
                      ? "100vw"
                      : "(min-width: 768px) 50vw, 100vw"
                  }
                  className="h-full w-full object-cover object-top"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-tr via-50% to-transparent ${isLight ? "from-black/65 via-black/10" : "from-white/85 via-white/10"}`}
                />
                <div className="absolute inset-x-5 bottom-5 lg:inset-x-10 lg:bottom-9">
                  {item.eyebrow && (
                    <p className={`texts_16_medium uppercase ${color}`}>
                      {item.eyebrow}
                    </p>
                  )}
                  {item.title && (
                    <h3 className={`head_26_medium pb-2 ${color}`}>
                      {item.title}
                    </h3>
                  )}
                  {item.buttonLabel && (
                    <UnderlineLink to={item.buttonUrl} light={isLight}>
                      {item.buttonLabel}
                    </UnderlineLink>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default Banners;

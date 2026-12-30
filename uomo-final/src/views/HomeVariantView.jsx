"use client";

import Hero from "@/component/homeVariants/Heroes";
import SectionRenderer from "@/component/homeVariants/Sections";
import { homeVariants } from "@/helper/layoutVariants";

const HomeVariantView = ({ variant, data }) => {
  const config = homeVariants[variant];

  return (
    <div
      className="mt-[72px] lg:mt-[85px]"
      style={{ "--accent": config.accent, "--tint": config.bg }}
    >
      <Hero
        hero={config.hero}
        products={data.products}
        categories={data.categories}
        images={data.images}
      />
      {config.sections.map((section, index) => (
        <SectionRenderer
          key={`${section.type}-${index}`}
          {...section}
          data={data}
        />
      ))}
    </div>
  );
};

export default HomeVariantView;

"use client";

import Hero from "@/component/homeVariants/Heroes";
import SectionRenderer from "@/component/homeVariants/Sections";
import { homeVariants } from "@/helper/layoutVariants";

const HomeVariantView = ({ variant, data }) => {
  const config = homeVariants[variant];

  return (
    <div
      className="pb-12"
      style={{
        "--accent": config.accent,
        "--tint": config.bg,
        // The accent as text, readable on the tint
        "--accent-text": `color-mix(in srgb, ${config.accent} ${config.hero.dark ? "45%, white" : "65%, black"})`,
      }}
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

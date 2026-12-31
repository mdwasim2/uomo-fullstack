import Banners from "./Banners";
import Benefits from "./Benefits";
import Categories from "./Categories";
import Deal from "./Deal";
import Gallery from "./Gallery";
import Hero from "./Hero";
import {
  Faq,
  ImageText,
  Journal,
  Newsletter,
  Partners,
  Reviews,
  RichText,
  Stats,
  Testimonials,
} from "./MoreSections";
import ProductRow from "./ProductRow";
import ProductTabs from "./ProductTabs";

const SECTIONS = {
  hero: Hero,
  categories: Categories,
  productTabs: ProductTabs,
  products: ProductRow,
  deal: Deal,
  banners: Banners,
  imageText: ImageText,
  richText: RichText,
  reviews: Reviews,
  benefits: Benefits,
  journal: Journal,
  faq: Faq,
  partners: Partners,
  gallery: Gallery,
  newsletter: Newsletter,
  testimonials: Testimonials,
  stats: Stats,
};

/**
 * Draws the sections in the order set in the dashboard. `alts` holds the
 * descriptions of images, by address. `hasHeading` is for pages that already
 * have a main heading above.
 */
const HomeSections = ({ sections, alts = {}, hasHeading = false }) =>
  sections.map(({ id, type, settings, data }, index) => {
    const Section = SECTIONS[type];
    return (
      Section && (
        <div key={id} data-section={id}>
          <Section
            settings={settings || {}}
            data={data}
            alts={alts}
            isFirst={index === 0 && !hasHeading}
          />
        </div>
      )
    );
  });

export default HomeSections;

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
};

/** Draws the sections in the order set in the dashboard. */
const HomeSections = ({ sections }) =>
  sections.map(({ id, type, settings, data }, index) => {
    const Section = SECTIONS[type];
    return (
      Section && (
        <div key={id} data-section={id}>
          <Section
            settings={settings || {}}
            data={data}
            isFirst={index === 0}
          />
        </div>
      )
    );
  });

export default HomeSections;

import { fetchPage, fetchSettings } from "@/api/serverFetch";
import RichPage from "@/component/common/RichPage";
import UnderlineLink from "@/component/layouts/home/UnderlineLink";
import CmsPage from "@/component/common/CmsPage";
import { pageMetadata } from "@/lib/pageMetadata";
import { toDescription } from "@/lib/seo";

const load = () => Promise.all([fetchPage("about"), fetchSettings()]);

export const generateMetadata = async () => {
  const [page, { store, seo }] = await load();
  return pageMetadata({
    title: page?.seo?.title || page?.title || `About ${store.name}`,
    description:
      page?.seo?.description ||
      page?.banner?.text ||
      toDescription(page?.content) ||
      seo.description,
    path: "/about",
    image: page?.seo?.image || page?.banner?.image,
  });
};

/** The page with the address "about", or a short stand-in until it exists. */
const Page = async () => {
  const [page, { store, seo }] = await load();
  if (page) return <CmsPage page={page} />;

  return (
    <RichPage title={`About ${store.name}`}>
      <p className="pb-8 text-[20px] leading-8 text-head">{seo.description}</p>
      <div className="flex gap-8">
        <UnderlineLink to="/shop">Shop all</UnderlineLink>
        <UnderlineLink to="/contact">Contact us</UnderlineLink>
      </div>
    </RichPage>
  );
};

export default Page;

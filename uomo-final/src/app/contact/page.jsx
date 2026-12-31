import { fetchBuiltInPage } from "@/api/serverFetch";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import Contact from "@/component/contactUs/Contact";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("contact");

const Page = async () => {
  const page = await fetchBuiltInPage("contact");
  return (
    <>
      <Contact header={<PageHeader page={page} slug="contact" />} />
      <PageSections page={page} />
    </>
  );
};

export default Page;

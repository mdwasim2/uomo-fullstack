import { fetchBuiltInPage } from "@/api/serverFetch";
import PageHeader from "@/component/common/PageHeader";
import PageSections from "@/component/common/PageSections";
import StoreLocation from "@/component/storeLocator/Store_location";
import { builtInMetadata } from "@/lib/pageMetadata";

export const generateMetadata = builtInMetadata("store-locator");

const Page = async () => {
  const page = await fetchBuiltInPage("store-locator");
  return (
    <>
      <StoreLocation header={<PageHeader page={page} slug="store-locator" />} />
      <PageSections page={page} />
    </>
  );
};

export default Page;

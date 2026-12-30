import StoreLocation from "@/component/storeLocator/Store_location";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Find a store",
  description: "Addresses, opening hours and directions.",
  path: "/store-locator",
});

const Page = () => <StoreLocation />;

export default Page;

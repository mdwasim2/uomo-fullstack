import Contact from "@/component/contactUs/Contact";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact us",
  description: "Send a message, call or visit us.",
  path: "/contact",
});

const Page = () => <Contact />;

export default Page;

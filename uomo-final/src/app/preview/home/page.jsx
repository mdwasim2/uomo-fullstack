import Preview from "@/views/Preview";

export const metadata = {
  title: "Homepage preview",
  robots: { index: false, follow: false },
};

const Page = () => <Preview kind="home" />;

export default Page;

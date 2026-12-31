import Preview from "@/views/Preview";

export const metadata = {
  title: "Page preview",
  robots: { index: false, follow: false },
};

const Page = () => <Preview kind="page" />;

export default Page;

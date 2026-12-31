import { fetchHome } from "@/api/serverFetch";
import Images from "@/component/common/Images";
import ComingSoon from "@/component/comingSoon/ComingSoon";

export const metadata = {
  title: "Coming soon",
  description: "Something new is on the way. Join the list to hear first.",
};

const Page = async () => {
  const hero = (await fetchHome()).sections.find(({ type }) => type === "hero");
  const image = hero?.settings?.slides?.[0]?.image;
  return (
    <section className="relative flex min-h-[calc(100vh-85px)] items-center justify-center overflow-hidden bg-[#f1ece6] px-5">
      <Images
        imgSrc={image}
        priority
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-white/80" />
      <ComingSoon />
    </section>
  );
};

export default Page;

import { fetchBanners } from "@/api/serverFetch";
import Images from "@/component/common/Images";
import ComingSoon from "@/component/comingSoon/ComingSoon";

export const metadata = {
  title: "Coming Soon | Uomo",
  description: "Something new is on the way. Join the list to hear first.",
};

const Page = async () => {
  const banners = await fetchBanners();
  const image = Array.isArray(banners) ? banners[0]?.bgImage : "";
  return (
    <section className="relative mt-[72px] flex min-h-[calc(100vh-85px)] items-center justify-center overflow-hidden bg-[#f1ece6] px-5 lg:mt-[85px]">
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

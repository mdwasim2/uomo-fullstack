import { Suspense } from "react";
import ShopBanner from "@/component/shopMain/shop/ShopBanner";

const Page = () => {
  return (
    <Suspense>
      <ShopBanner />
    </Suspense>
  );
};

export default Page;

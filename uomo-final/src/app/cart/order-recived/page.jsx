import { Suspense } from "react";
import ShopInfo from "@/component/shopMain/shopPage/shopInfo/ShopInfo";

export const metadata = { title: "Order received" };

const Page = () => (
  <Suspense>
    <ShopInfo />
  </Suspense>
);

export default Page;

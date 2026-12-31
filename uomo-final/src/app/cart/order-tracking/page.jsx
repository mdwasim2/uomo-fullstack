import OrderTracking from "@/component/shopMain/shopPage/orderTracking/OrderTracking";

export const metadata = {
  title: "Track an order",
  description:
    "See where your order is with its number and your email address.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/cart/order-tracking" },
};

const Page = () => <OrderTracking />;

export default Page;

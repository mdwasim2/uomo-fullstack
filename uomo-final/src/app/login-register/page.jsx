import { Suspense } from "react";
import RegiLog from "@/component/auth/regiLog/RegiLog";

export const metadata = {
  title: "Log in or register",
  robots: { index: false, follow: true },
};

const Page = () => (
  <Suspense>
    <RegiLog />
  </Suspense>
);

export default Page;

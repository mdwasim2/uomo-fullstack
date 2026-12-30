import Footer from "@/component/common/Footer";
import BottomNavMobile from "@/component/common/navbar/BottomNavMobile";
import Navbar from "@/component/common/navbar/Navbar";
import ScrollToTopOnRouteChange from "./ScrollToTopOnRouteChange";

const AppChrome = ({ children }) => {
  return (
    <>
      <ScrollToTopOnRouteChange />
      <Navbar />
      <main className="pb-[78px] lg:pb-0">{children}</main>
      <BottomNavMobile />
      <Footer />
    </>
  );
};

export default AppChrome;

import NavImages from "@/assets/images/navicon.png";
import NotFoundImages from "@/assets/images/not-fund-img.jpg";
import AddToCart from "@/assets/images/ssd.png";
import NavTabs from "@/assets/images/nav-tabs2.avif";
import FooterPaymentImgage from "@/assets/images/footer-payment.png";
import ShopProductImg from "@/assets/images/insideBlog.png";
import RithikImages from "@/assets/images/hrithik.jpg";
import ShpBanner from "@/assets/images/shop-banner.webp";

const resolveImageSrc = (image) =>
  typeof image === "string" ? image : image?.src || "";

const allImages = {
  navLogo: resolveImageSrc(NavImages),
  notFoundPage: resolveImageSrc(NotFoundImages),
  addtocart: resolveImageSrc(AddToCart),
  navtabImg: resolveImageSrc(NavTabs),
  footerPaymenetImg: resolveImageSrc(FooterPaymentImgage),
  shopimg: resolveImageSrc(ShopProductImg),
  rithik: resolveImageSrc(RithikImages),
  shopBanner: resolveImageSrc(ShpBanner),
};
export default allImages;

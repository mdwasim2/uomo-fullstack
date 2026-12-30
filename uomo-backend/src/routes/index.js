const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("../auth/routes/authRoutes");
const productRoutes = require("../products/routes/productRoutes");
const orderRoutes = require("../orders/routes/orderRoutes");
const bannerRoutes = require("../banners/routes/bannerRoutes");
const categoryRoutes = require("../categories/routes/categoryRoutes");
const subcategoryRoutes = require("../subcategories/routes/subcategoryRoutes");
const branchRoutes = require("../branches/routes/branchRoutes");
const brandRoutes = require("../brands/routes/brandRoutes");
const cartRoutes = require("../cart/routes/cartRoutes");
const paymentRoutes = require("../payments/routes/paymentRoutes");
const eventRoutes = require("../events/routes/eventRoutes");
const journalRoutes = require("../journals/routes/journalRoutes");
const salesTargetRoutes = require("../sales-targets/routes/salesTargetRoutes");
const springCollectionRoutes = require("../spring-collections/routes/springCollectionRoutes");
const collectionSectionRoutes = require("../collection-sections/routes/collectionSectionRoutes");
const limitedEditionRoutes = require("../limited-editions/routes/limitedEditionRoutes");
const deliveryChargeRoutes = require("../delivery-charge/routes/deliveryChargeRoutes");
const newsletterRoutes = require("../newsletter/routes/newsletterRoutes");
const contactRoutes = require("../contact/routes/contactRoutes");
const partnerCompanyRoutes = require("../partner-companies/routes/partnerCompanyRoutes");
const reviewRoutes = require("../reviews/routes/reviewRoutes");
const cmsRoutes = require("../cms/routes/cmsRoutes");
const mediaRoutes = require("../media/routes/mediaRoutes");
const couponRoutes = require("../coupons/routes/couponRoutes");
const returnRoutes = require("../returns/routes/returnRoutes");
const inventoryRoutes = require("../inventory/routes/inventoryRoutes");
const customerRoutes = require("../customers/routes/customerRoutes");
const staffRoutes = require("../staff/routes/staffRoutes");
const analyticsRoutes = require("../analytics/routes/analyticsRoutes");
const notificationRoutes = require("../notifications/routes/notificationRoutes");
const wishlistRoutes = require("../wishlist/routes/wishlistRoutes");
const searchRoutes = require("../search/searchRoutes");
const activityLogger = require("../middlewares/activityLogger");

const router = express.Router();

router.use(activityLogger);

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);
router.use("/banners", bannerRoutes);
router.use("/categories", categoryRoutes);
router.use("/subcategories", subcategoryRoutes);
router.use("/branches", branchRoutes);
router.use("/brands", brandRoutes);
router.use("/cart", cartRoutes);
router.use("/payments", paymentRoutes);
router.use("/events", eventRoutes);
router.use("/journals", journalRoutes);
router.use("/sales-targets", salesTargetRoutes);
router.use("/spring-collections", springCollectionRoutes);
router.use("/collection-sections", collectionSectionRoutes);
router.use("/limited-editions", limitedEditionRoutes);
router.use("/delivery-charge", deliveryChargeRoutes);
router.use("/newsletter", newsletterRoutes);
router.use("/contact", contactRoutes);
router.use("/partner-companies", partnerCompanyRoutes);
router.use("/reviews", reviewRoutes);
router.use("/cms", cmsRoutes);
router.use("/media", mediaRoutes);
router.use("/coupons", couponRoutes);
router.use("/returns", returnRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/customers", customerRoutes);
router.use("/staff", staffRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/notifications", notificationRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/search", searchRoutes);

router.get("/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "down" });
});

router.get("/", (req, res) => {
  res.json({ message: "uomo-backend API v1" });
});

module.exports = router;

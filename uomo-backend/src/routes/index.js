const express = require("express");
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
const uploadRoutes = require("./uploadRoutes");

const router = express.Router();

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
router.use("/uploads", uploadRoutes);

router.get("/", (req, res) => {
  res.json({ message: "uomo-backend API v1" });
});

module.exports = router;

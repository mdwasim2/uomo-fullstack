const ActivityLog = require("../models/activityLogModel");

const VERBS = {
  POST: "Added",
  PUT: "Changed",
  PATCH: "Changed",
  DELETE: "Deleted",
};
const AREAS = {
  orders: "an order",
  products: "a product",
  categories: "a category",
  subcategories: "a subcategory",
  brands: "a brand",
  coupons: "a coupon",
  returns: "a return",
  reviews: "a review",
  inventory: "stock",
  journals: "a journal post",
  media: "media",
  staff: "staff access",
  contact: "a message",
  newsletter: "a subscriber",
  branches: "a store location",
  customers: "a customer note",
  cms: "website content",
  "delivery-charge": "delivery charges",
  "sales-targets": "a sales target",
  "partner-companies": "a partner",
  "collection-sections": "a collection",
};
// Reads sent as POST, and personal settings
const IGNORED =
  /\/(preview|quote|read|track|login|logout|refresh)$|^\/(auth\/me|events|cart|wishlist)/;

/** Record what staff change, once the change has succeeded. */
const activityLogger = (req, res, next) => {
  if (!VERBS[req.method] || IGNORED.test(req.path)) return next();
  const path = req.path;
  res.on("finish", () => {
    const { user } = req;
    if (res.statusCode >= 400 || !["admin", "staff"].includes(user?.role))
      return;
    const area = path.split("/")[1];
    let subject = AREAS[area] || area;
    if (area === "auth") subject = "a customer or merchant account";
    if (/^\/cms\/admin\/home/.test(path)) subject = "the homepage";
    if (/^\/cms\/admin\/pages/.test(path)) subject = "a page";
    if (/^\/cms\/admin\/faqs/.test(path)) subject = "a question in the FAQ";
    if (/^\/cms\/admin\/settings/.test(path)) subject = "store settings";
    if (/publish$/.test(path)) subject = "the homepage and published it";
    let verb = VERBS[req.method];
    if (/\/(notes|refunds|cancel|publish|adjust|import)$/.test(path))
      verb = "Changed";
    ActivityLog.create({
      user: user.id,
      userName: user.name,
      action: `${verb} ${subject}`,
      method: req.method,
      path,
      area,
    }).catch((error) => console.error("Activity log failed:", error.message));
  });
  return next();
};

module.exports = activityLogger;

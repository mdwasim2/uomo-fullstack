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
  /\/(preview|quote|read|track|login|logout|refresh|vitals)$|^\/(auth\/me|events|cart|wishlist)/;

/** The name of the record in an answer, so the log says what was changed. */
const subjectOf = (body) => {
  if (!body || typeof body !== "object") return "";
  const item = body.items?.length === 1 ? body.items[0] : body;
  const name = item.title || item.name || item.question || item.filename;
  return typeof name === "string" ? name : item.code || "";
};

/** Sign-ins to accounts that can open the dashboard, successful or not. */
const recordSignIn = (user, req, isSuccess) => {
  if (!["admin", "staff"].includes(user?.role)) return;
  ActivityLog.create({
    user: user._id,
    userName: user.name,
    action: isSuccess ? "Signed in" : "Failed sign-in",
    method: req.method,
    path: "/auth/login",
    area: "auth",
    ip: req.ip,
  }).catch((error) => console.error("Activity log failed:", error.message));
};

/** Record what staff change, once the change has succeeded. */
const activityLogger = (req, res, next) => {
  if (!VERBS[req.method] || IGNORED.test(req.path)) return next();
  const path = req.path;
  let answer;
  const send = res.json.bind(res);
  res.json = (body) => {
    answer = body;
    return send(body);
  };
  res.on("finish", () => {
    const { user } = req;
    if (res.statusCode >= 400 || !["admin", "staff"].includes(user?.role))
      return;
    const area = path.split("/")[1];
    let subject = AREAS[area] || area;
    if (/^\/staff\/roles/.test(path)) subject = "a role";
    if (area === "auth") subject = "a customer or merchant account";
    if (/^\/cms\/admin\/home/.test(path)) subject = "the homepage";
    if (/^\/cms\/admin\/pages/.test(path)) subject = "a page";
    if (/^\/cms\/admin\/faqs/.test(path)) subject = "a question in the FAQ";
    if (/^\/cms\/admin\/settings/.test(path)) subject = "store settings";
    if (/^\/cms\/admin\/seo/.test(path)) subject = "search engine texts";
    if (/publish$/.test(path)) subject = "the homepage and published it";
    let verb = VERBS[req.method];
    if (/\/draft$/.test(path)) {
      verb = req.method === "DELETE" ? "Discarded" : "Saved";
      subject = `a draft of ${subject}`;
    }
    if (/\/password-reset$/.test(path)) {
      verb = "Sent";
      subject = "a password reset link";
    }
    if (/\/sign-out$/.test(path)) {
      verb = "Ended";
      subject = "a person's sessions";
    }
    if (/^\/media\/.+\/replace$/.test(path)) verb = "Replaced";
    if (/\/(notes|refunds|cancel|publish|adjust|import)$/.test(path))
      verb = "Changed";
    ActivityLog.create({
      user: user.id,
      userName: user.name,
      action: `${verb} ${subject}`,
      subject: String(res.locals.subject || subjectOf(answer)).slice(0, 200),
      method: req.method,
      path,
      area,
    }).catch((error) => console.error("Activity log failed:", error.message));
  });
  return next();
};

module.exports = activityLogger;
module.exports.recordSignIn = recordSignIn;

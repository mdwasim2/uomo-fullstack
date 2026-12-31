const express = require("express");
const asyncHandler = require("express-async-handler");
const Page = require("../models/pageModel");
const orderService = require("../orders/services/orderService");
const customerService = require("../customers/services/customerService");
const productService = require("../products/services/productService");
const { protect, dashboardUser } = require("../middlewares/authMiddleware");
const { hasPermission } = require("../utils/permissions");
const { contains } = require("../utils/query");

const router = express.Router();
const PAGE = { page: 1, limit: 5, skip: 0, sort: "-createdAt" };

/** One search box over everything the user is allowed to open. */
router.get(
  "/",
  protect,
  dashboardUser,
  asyncHandler(async (req, res) => {
    const search = String(req.query.q || "").trim();
    if (search.length < 2) return res.json({ groups: [] });
    const can = (key) => hasPermission(req.user, key);
    const seesProducts = can("products.manage") || req.user.role === "merchant";

    const [products, orders, customers, pages] = await Promise.all([
      seesProducts &&
        productService.listAdminProducts({ search }, PAGE, req.user),
      can("orders.view") &&
        orderService.listOrders(orderService.buildFilter({ search }), PAGE),
      can("customers.view") && customerService.listCustomers({ search }, PAGE),
      can("pages.manage") &&
        Page.find({ title: contains(search), kind: { $ne: "builtin" } })
          .select("title slug")
          .limit(5)
          .lean(),
    ]);

    res.json({
      groups: [
        {
          label: "Orders",
          items: (orders?.items || []).map((item) => ({
            id: item._id,
            title: `${orderService.orderNumber(item)} ${orderService.customerName(item)}`,
            detail: `৳${item.total.toLocaleString("en-US")}, ${item.status}`,
            link: `/orders/${item._id}`,
          })),
        },
        {
          label: "Products",
          items: (products?.items || []).map((item) => ({
            id: item._id,
            title: item.name,
            detail: [item.category, item.sku].filter(Boolean).join(", "),
            image: item.images?.[0],
            link: `/products/${item._id}`,
          })),
        },
        {
          label: "Customers",
          items: (customers?.items || []).map((item) => ({
            id: item._id,
            title: item.name,
            detail: item.email || item.phone,
            link: `/customers/${item._id}`,
          })),
        },
        {
          label: "Pages",
          items: (pages || []).map((item) => ({
            id: item._id,
            title: item.title,
            detail: `/${item.slug}`,
            link: `/website/pages/${item._id}`,
          })),
        },
      ].filter((group) => group.items.length),
    });
  }),
);

module.exports = router;

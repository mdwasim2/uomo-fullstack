/**
 * Every permission a staff role can hold, grouped for the role editor.
 * Admins hold all of them implicitly.
 */
const PERMISSION_GROUPS = [
  {
    key: "orders",
    label: "Orders",
    permissions: [
      { key: "orders.view", label: "View orders and payments" },
      { key: "orders.manage", label: "Update orders, payments and returns" },
    ],
  },
  {
    key: "catalog",
    label: "Catalog",
    permissions: [
      { key: "products.manage", label: "Create and edit products" },
      { key: "products.cost", label: "See and edit cost prices" },
      { key: "inventory.manage", label: "Adjust stock" },
    ],
  },
  {
    key: "customers",
    label: "Customers",
    permissions: [
      { key: "customers.view", label: "View customers" },
      {
        key: "customers.manage",
        label: "Block accounts and approve merchants",
      },
      { key: "reviews.manage", label: "Moderate and answer reviews" },
      { key: "messages.manage", label: "Read and answer contact messages" },
    ],
  },
  {
    key: "marketing",
    label: "Marketing",
    permissions: [
      { key: "marketing.manage", label: "Coupons and newsletter subscribers" },
    ],
  },
  {
    key: "website",
    label: "Website",
    permissions: [
      { key: "content.manage", label: "Homepage, pages, journal and media" },
    ],
  },
  {
    key: "business",
    label: "Business",
    permissions: [
      { key: "reports.view", label: "Sales and revenue reports" },
      { key: "settings.manage", label: "Store, shipping and SEO settings" },
    ],
  },
];

const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((item) => item.key),
);

const DEFAULT_ROLES = [
  {
    name: "Store manager",
    description: "Runs the shop day to day, without staff access",
    permissions: ALL_PERMISSIONS,
  },
  {
    name: "Order fulfilment",
    description: "Packs, ships and handles returns",
    permissions: ["orders.view", "orders.manage", "inventory.manage"],
  },
  {
    name: "Content editor",
    description: "Edits the website, journal and product listings",
    permissions: ["content.manage", "products.manage"],
  },
  {
    name: "Customer support",
    description: "Answers customers and looks up orders",
    permissions: [
      "orders.view",
      "customers.view",
      "reviews.manage",
      "messages.manage",
    ],
  },
];

const hasPermission = (user, permission) =>
  user?.role === "admin" ||
  (user?.role === "staff" && user.permissions?.includes(permission)) ||
  false;

module.exports = {
  PERMISSION_GROUPS,
  ALL_PERMISSIONS,
  DEFAULT_ROLES,
  hasPermission,
};

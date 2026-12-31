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
      { key: "categories.manage", label: "Create, edit and order categories" },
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
      { key: "home.manage", label: "Homepage" },
      { key: "pages.manage", label: "Pages" },
      {
        key: "content.manage",
        label: "Journal, FAQ, collections, partners and store locations",
      },
      {
        key: "appearance.manage",
        label: "Menus, footer, colors, fonts and social links",
      },
      { key: "media.manage", label: "Edit, replace and delete media" },
      { key: "seo.manage", label: "Search engine titles and settings" },
      {
        key: "content.publish",
        label: "Publish: without it, changes stay drafts",
      },
    ],
  },
  {
    key: "business",
    label: "Business",
    permissions: [
      { key: "reports.view", label: "Sales reports and website speed" },
      {
        key: "settings.manage",
        label: "Store, checkout and tracking settings",
      },
    ],
  },
  {
    key: "administration",
    label: "Administration",
    permissions: [
      { key: "staff.manage", label: "Add staff and change what they can do" },
      { key: "activity.view", label: "See what everyone changed" },
    ],
  },
];

const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((item) => item.key),
);

/**
 * Roles saved before permissions were split up. Until such a role is saved
 * again it keeps everything its old permissions allowed.
 */
const ROLE_VERSION = 2;
const SPLIT = {
  "content.manage": [
    "home.manage",
    "pages.manage",
    "appearance.manage",
    "media.manage",
    "content.publish",
  ],
  "products.manage": ["categories.manage"],
  "settings.manage": ["seo.manage"],
};

const rolePermissions = (role) => {
  if (!role) return [];
  const permissions = role.permissions || [];
  if (role.version >= ROLE_VERSION) return permissions;
  return [
    ...new Set(permissions.flatMap((key) => [key, ...(SPLIT[key] || [])])),
  ];
};

const without = (...keys) =>
  ALL_PERMISSIONS.filter((key) => !keys.includes(key));

/**
 * Starting points for roles. The Super Admin is not one of them: it is the
 * account role "admin", which holds every permission and cannot be edited.
 */
const DEFAULT_ROLES = [
  {
    name: "Admin",
    description: "Everything, including staff, except other super admins",
    permissions: ALL_PERMISSIONS,
  },
  {
    name: "Store manager",
    description: "Runs the shop day to day, without staff access",
    permissions: without("staff.manage", "activity.view"),
  },
  {
    name: "Content manager",
    description: "Runs the whole website and decides what goes live",
    permissions: [
      "home.manage",
      "pages.manage",
      "content.manage",
      "appearance.manage",
      "media.manage",
      "seo.manage",
      "content.publish",
      "categories.manage",
    ],
  },
  {
    name: "Editor",
    description: "Writes drafts for someone else to publish",
    permissions: ["home.manage", "pages.manage", "content.manage"],
  },
  {
    name: "Media manager",
    description: "Keeps the media library in order",
    permissions: ["media.manage"],
  },
  {
    name: "Order fulfilment",
    description: "Packs, ships and handles returns",
    permissions: ["orders.view", "orders.manage", "inventory.manage"],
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
  ROLE_VERSION,
  rolePermissions,
  hasPermission,
};

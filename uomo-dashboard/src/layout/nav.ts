import {
  Boxes,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardList,
  CreditCard,
  FileText,
  Gauge,
  Handshake,
  History,
  House,
  Images,
  Layers,
  LayoutTemplate,
  Mail,
  MapPin,
  MessageSquare,
  Newspaper,
  PackageOpen,
  Palette,
  PanelTop,
  ScanSearch,
  CircleHelp,
  Settings,
  Shirt,
  ShoppingCart,
  Star,
  Tags,
  TicketPercent,
  Undo2,
  UserCog,
  Users,
  Award,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Any one of these opens it; none means everyone in the dashboard */
  needs?: string[];
  merchant?: boolean;
  /** Key of the waiting-tasks count shown beside it */
  badge?: string;
};

export const NAV: { label?: string; items: NavItem[] }[] = [
  {
    items: [
      { to: "/", label: "Overview", icon: House, merchant: true },
      {
        to: "/reports",
        label: "Reports",
        icon: ChartNoAxesColumn,
        needs: ["reports.view"],
      },
    ],
  },
  {
    label: "Sales",
    items: [
      {
        to: "/orders",
        label: "Orders",
        icon: ClipboardList,
        needs: ["orders.view"],
        badge: "orders",
      },
      {
        to: "/incomplete-orders",
        label: "Incomplete orders",
        icon: ShoppingCart,
        needs: ["orders.view"],
      },
      {
        to: "/payments",
        label: "Payments",
        icon: CreditCard,
        needs: ["orders.view"],
      },
      {
        to: "/returns",
        label: "Returns",
        icon: Undo2,
        needs: ["orders.view"],
        badge: "returns",
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        to: "/products",
        label: "Products",
        icon: Shirt,
        needs: ["products.manage"],
        merchant: true,
        badge: "approvals",
      },
      {
        to: "/categories",
        label: "Categories",
        icon: Tags,
        needs: ["categories.manage"],
      },
      {
        to: "/brands",
        label: "Brands",
        icon: Award,
        needs: ["products.manage"],
        merchant: true,
      },
      {
        to: "/inventory",
        label: "Inventory",
        icon: Boxes,
        needs: ["inventory.manage"],
        badge: "outOfStock",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        to: "/customers",
        label: "Customers",
        icon: Users,
        needs: ["customers.view"],
      },
      {
        to: "/merchants",
        label: "Merchants",
        icon: Handshake,
        needs: ["customers.view"],
        badge: "merchants",
      },
      {
        to: "/reviews",
        label: "Reviews",
        icon: Star,
        needs: ["reviews.manage"],
      },
      {
        to: "/messages",
        label: "Messages",
        icon: MessageSquare,
        needs: ["messages.manage"],
        badge: "messages",
      },
    ],
  },
  {
    label: "Marketing",
    items: [
      {
        to: "/coupons",
        label: "Coupons",
        icon: TicketPercent,
        needs: ["marketing.manage"],
      },
      {
        to: "/subscribers",
        label: "Subscribers",
        icon: Mail,
        needs: ["marketing.manage"],
      },
    ],
  },
  {
    label: "Website",
    items: [
      {
        to: "/website/home",
        label: "Homepage",
        icon: LayoutTemplate,
        needs: ["home.manage"],
      },
      {
        to: "/website/pages",
        label: "Pages",
        icon: FileText,
        needs: ["pages.manage"],
      },
      {
        to: "/website/journal",
        label: "Journal",
        icon: Newspaper,
        needs: ["content.manage"],
      },
      {
        to: "/website/faq",
        label: "FAQ",
        icon: CircleHelp,
        needs: ["content.manage"],
      },
      {
        to: "/website/collections",
        label: "Collections",
        icon: Layers,
        needs: ["content.manage"],
      },
      {
        to: "/website/menus",
        label: "Menus",
        icon: PanelTop,
        needs: ["appearance.manage"],
      },
      {
        to: "/website/appearance",
        label: "Appearance",
        icon: Palette,
        needs: ["appearance.manage", "settings.manage"],
      },
      {
        to: "/website/media",
        label: "Media library",
        icon: Images,
        needs: ["media.manage"],
      },
      {
        to: "/website/seo",
        label: "Search engines",
        icon: ScanSearch,
        needs: ["seo.manage"],
      },
      {
        to: "/website/speed",
        label: "Speed",
        icon: Gauge,
        needs: ["reports.view"],
      },
      {
        to: "/website/partners",
        label: "Partners",
        icon: PackageOpen,
        needs: ["content.manage"],
      },
      {
        to: "/website/stores",
        label: "Store locations",
        icon: MapPin,
        needs: ["content.manage"],
        merchant: true,
      },
    ],
  },
  {
    label: "Manage",
    items: [
      {
        to: "/calendar",
        label: "Calendar",
        icon: CalendarDays,
        merchant: true,
      },
      {
        to: "/settings",
        label: "Settings",
        icon: Settings,
        needs: ["settings.manage"],
      },
      {
        to: "/staff",
        label: "Staff and roles",
        icon: UserCog,
        needs: ["staff.manage"],
      },
      {
        to: "/activity",
        label: "Activity",
        icon: History,
        needs: ["activity.view"],
      },
    ],
  },
];

export const canOpen = (
  item: Pick<NavItem, "needs" | "merchant">,
  auth: { can: (permission: string) => boolean; isMerchant: boolean },
) =>
  auth.isMerchant
    ? Boolean(item.merchant)
    : !item.needs || item.needs.some((permission) => auth.can(permission));

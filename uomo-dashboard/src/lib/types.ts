export type List<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  counts?: Record<string, number>;
};

export type User = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: "admin" | "staff" | "merchant" | "user";
  roleName?: string;
  permissions?: string[];
  merchantStatus?: string;
  businessName?: string;
  profileImage?: string;
};

export type Variant = {
  _id?: string;
  color: string;
  size: string;
  sku: string;
  price: number;
  stock: number;
  images?: string[];
  isActive?: boolean;
};

export type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  sku?: string;
  barcode?: string;
  trackInventory?: boolean;
  lowStockThreshold?: number;
  stock: number;
  images: string[];
  brand?: string;
  category?: string;
  subcategory?: string;
  status?: "draft" | "published";
  isActive?: boolean;
  isFeatured?: boolean;
  tags?: string[];
  attributes?: { name: string; value: string }[];
  relatedProducts?: Pick<Product, "_id" | "name" | "images" | "price">[];
  seo?: { title: string; description: string };
  variants: Variant[];
  merchant?: { _id: string; name: string; businessName?: string };
  createdAt: string;
  updatedAt: string;
};

export type Address = Record<
  | "firstName"
  | "lastName"
  | "company"
  | "country"
  | "streetAddress"
  | "streetAddress2"
  | "city"
  | "province"
  | "postcode"
  | "phone"
  | "email",
  string
> & { formatted?: string };

export type Order = {
  _id: string;
  user?: { _id: string; name: string; email?: string };
  customerType: string;
  items: {
    _id: string;
    product?: { _id: string; name: string; slug: string; images: string[] };
    productName: string;
    image?: string;
    color?: string;
    size?: string;
    sku?: string;
    quantity: number;
    price: number;
  }[];
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  deliveryCharge: number;
  total: number;
  status: string;
  nextStatuses?: string[];
  paymentStatus: string;
  paymentMethod: string;
  paymentReference?: string;
  refundedAmount?: number;
  courier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  orderNotes?: string;
  billingAddress: Address;
  shippingAddressDetails: Address;
  shipToDifferentAddress?: boolean;
  internalNotes?: { text: string; userName: string; createdAt: string }[];
  timeline?: { event: string; userName?: string; createdAt: string }[];
  createdAt: string;
};

export type Category = {
  _id: string;
  title: string;
  subtitle?: string;
  slug: string;
  description?: string;
  image: string;
  imageAlt?: string;
  isActive: boolean;
  displayOrder?: number;
  seo?: { title: string; description: string };
};

export type Subcategory = {
  _id: string;
  title: string;
  image?: string;
  isActive: boolean;
  category: { _id: string; title: string } | string;
};

export type Media = {
  _id: string;
  url: string;
  filename: string;
  alt?: string;
  kind?: "image" | "file";
  folder?: string;
  mimeType?: string;
  width?: number;
  height?: number;
  size?: number;
  createdAt: string;
};

export type PageContent = {
  title: string;
  slug: string;
  content: string;
  banner: { image: string; text: string; textColor: "dark" | "light" };
  sections: Section[];
  isListed: boolean;
  seo: { title: string; description: string; image: string };
};

export type Page = PageContent & {
  _id: string;
  /** "builtin" pages are drawn by the storefront; only their texts change */
  kind?: "page" | "builtin";
  status: "draft" | "published";
  /** Changes to a published page that are not live yet */
  draft?: Partial<PageContent> | null;
  hasDraft?: boolean;
  updatedAt: string;
};

export type Journal = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: string;
  isActive: boolean;
  publishedAt: string;
  seo?: { title: string; description: string };
};

export type Section = {
  id: string;
  type: string;
  visible: boolean;
  settings: Record<string, unknown>;
};

export type MenuLink = { label: string; url: string };

export type Settings = {
  store: Record<
    | "name"
    | "logoUrl"
    | "faviconUrl"
    | "email"
    | "phone"
    | "address"
    | "hours"
    | "legalName"
    | "registration",
    string
  >;
  announcement: { enabled: boolean; text: string; url: string };
  appearance: {
    accentColor: string;
    inkColor: string;
    headingFont: string;
    bodyFont: string;
    shopLayout: number;
    productLayout: number;
    showNewsletterPopup: boolean;
  };
  header: {
    sticky: boolean;
    showSearch: boolean;
    showWishlist: boolean;
    menu: (MenuLink & { showCategories: boolean; children: MenuLink[] })[];
  };
  footer: {
    columns: { title: string; links: MenuLink[] }[];
    showNewsletter: boolean;
    newsletterText: string;
    showPaymentIcons: boolean;
    copyright: string;
  };
  social: Record<string, string>;
  seo: {
    title: string;
    description: string;
    shareImage: string;
    allowIndexing: boolean;
    googleVerification: string;
    bingVerification: string;
    xHandle: string;
  };
  tracking: {
    googleAnalyticsId: string;
    googleTagManagerId: string;
    metaPixelId: string;
    askConsent: boolean;
  };
  checkout: {
    guestCheckout: boolean;
    payments: {
      key: string;
      label: string;
      enabled: boolean;
      instructions: string;
    }[];
    returnsEnabled: boolean;
    returnWindowDays: number;
  };
};

export type Report = {
  from: string;
  to: string;
  days: number;
  interval: "day" | "month";
  totals: Totals;
  previousTotals: Totals;
  points: { date: string; revenue: number; orders: number }[];
  products: {
    _id: string;
    name: string;
    category?: string;
    image?: string;
    units: number;
    revenue: number;
    exists: boolean;
  }[];
  categories: { _id: string; units: number; revenue: number }[];
  districts: { _id: string; orders: number; revenue: number }[];
  methods: { _id: string; orders: number; revenue: number }[];
  statuses: Record<string, number>;
};
export type Totals = {
  revenue: number;
  orders: number;
  units: number;
  averageOrder: number;
  newCustomers: number;
};

import {
  AlignLeft,
  BadgeCheck,
  CircleHelp,
  Columns2,
  GalleryHorizontalEnd,
  Grid2x2,
  Handshake,
  Hash,
  Images,
  LayoutGrid,
  Mail,
  MessageSquareQuote,
  Newspaper,
  Quote,
  Rows3,
  Shirt,
  Timer,
  type LucideIcon,
} from "lucide-react";
import type { FieldDef, Values } from "../../components/Fields";
import type { Category } from "../../lib/types";

const button: FieldDef[] = [
  { name: "buttonLabel", label: "Button text", half: true },
  { name: "buttonUrl", label: "Button link", type: "url", half: true },
];
const title: FieldDef = { name: "title", label: "Heading" };
const limit = (label = "How many"): FieldDef => ({
  name: "limit",
  label,
  type: "number",
  max: 24,
  required: true,
  half: true,
});
const textColor: FieldDef = {
  name: "textColor",
  label: "Text color",
  type: "select",
  half: true,
  options: [
    { value: "dark", label: "Dark" },
    { value: "light", label: "Light" },
  ],
};

export type SectionType = {
  label: string;
  hint: string;
  icon: LucideIcon;
  fields: FieldDef[] | ((categories: Category[]) => FieldDef[]);
  initial: Values;
};

/** The sections pages are built from; mirrors homeSchema.js in the API. */
export const SECTION_TYPES: Record<string, SectionType> = {
  hero: {
    label: "Slideshow",
    hint: "Large images with a heading and button",
    icon: GalleryHorizontalEnd,
    initial: { slides: [], autoplaySeconds: 5 },
    fields: [
      {
        name: "slides",
        label: "Slides",
        type: "list",
        itemLabel: "slide",
        max: 8,
        newItem: {
          image: "",
          title: "",
          align: "left",
          textColor: "dark",
          buttonLabel: "Shop now",
          buttonUrl: "/shop",
        },
        fields: [
          {
            name: "image",
            label: "Background image",
            type: "image",
            hint: "About 1920 by 900 pixels",
          },
          {
            name: "overlayImage",
            label: "Picture on top",
            type: "image",
            hint: "Optional cut-out with a transparent background",
          },
          { name: "eyebrow", label: "Small line above" },
          title,
          { name: "subtitle", label: "Second line" },
          {
            name: "align",
            label: "Text position",
            type: "select",
            half: true,
            options: [
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
            ],
          },
          textColor,
          ...button,
        ],
      },
      {
        name: "autoplaySeconds",
        label: "Seconds per slide",
        type: "number",
        max: 30,
        required: true,
        hint: "0 stops automatic changes",
      },
    ],
  },
  categories: {
    label: "Categories",
    hint: "Category pictures with links",
    icon: Grid2x2,
    initial: {
      eyebrow: "",
      title: "Shop by category",
      limit: 4,
      categoryIds: [],
    },
    fields: (categories) => [
      { name: "eyebrow", label: "Small line above" },
      title,
      {
        name: "categoryIds",
        label: "Categories",
        type: "checks",
        options: categories
          .filter((item) => item.isActive)
          .map((item) => ({ value: item._id, label: item.title })),
        hint: "Shown in the order you tick them. Tick none to show the first ones from your list.",
      },
      {
        ...limit(),
        when: (values) => !(values.categoryIds as string[])?.length,
      },
    ],
  },
  productTabs: {
    label: "Products in tabs",
    hint: "New arrivals, best sellers and each category",
    icon: Rows3,
    initial: {
      title: "Our products",
      limit: 8,
      showBestSellers: true,
      buttonLabel: "See all products",
      buttonUrl: "/shop",
    },
    fields: [
      title,
      limit("Products per tab"),
      {
        name: "showBestSellers",
        label: "Include a best sellers tab",
        type: "switch",
      },
      ...button,
    ],
  },
  products: {
    label: "Products",
    hint: "Featured, new, on sale or ones you choose",
    icon: Shirt,
    initial: {
      title: "New arrivals",
      source: "newest",
      productIds: [],
      layout: "carousel",
      limit: 8,
      category: "",
    },
    fields: (categories) => [
      title,
      {
        name: "source",
        label: "Show",
        type: "select",
        options: [
          { value: "newest", label: "New arrivals" },
          { value: "bestsellers", label: "Best sellers" },
          { value: "featured", label: "Featured products" },
          { value: "sale", label: "On sale" },
          { value: "category", label: "One category" },
          { value: "manual", label: "Products I choose" },
        ],
      },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "", label: "Choose a category" },
          ...categories.map(({ title }) => ({ value: title, label: title })),
        ],
        when: (values) => values.source === "category",
      },
      {
        name: "productIds",
        label: "Products",
        type: "products",
        when: (values) => values.source === "manual",
      },
      {
        name: "layout",
        label: "Layout",
        type: "select",
        half: true,
        options: [
          { value: "grid", label: "Grid" },
          { value: "carousel", label: "Sliding row" },
        ],
      },
      { ...limit(), when: (values) => values.source !== "manual" },
      ...button,
    ],
  },
  deal: {
    label: "Deal with countdown",
    hint: "A wide image that counts down to a date",
    icon: Timer,
    initial: {
      title: "",
      buttonLabel: "Shop now",
      buttonUrl: "/shop",
      endsAt: "",
    },
    fields: [
      { name: "image", label: "Background image", type: "image" },
      { name: "eyebrow", label: "Small line above" },
      title,
      { name: "subtitle", label: "Second line" },
      {
        name: "endsAt",
        label: "Ends",
        type: "datetime",
        hint: "The countdown disappears after this",
      },
      ...button,
    ],
  },
  banners: {
    label: "Banners",
    hint: "Up to three pictures side by side",
    icon: Columns2,
    initial: { items: [] },
    fields: [
      {
        name: "items",
        label: "Banners",
        type: "list",
        itemLabel: "banner",
        max: 3,
        newItem: {
          image: "",
          title: "",
          textColor: "dark",
          buttonLabel: "Shop now",
          buttonUrl: "/shop",
        },
        fields: [
          { name: "image", label: "Image", type: "image" },
          { name: "eyebrow", label: "Small line above" },
          title,
          textColor,
          ...button,
        ],
      },
    ],
  },
  imageText: {
    label: "Image and text",
    hint: "Tell a story next to a picture",
    icon: LayoutGrid,
    initial: { title: "", text: "", imageSide: "left" },
    fields: [
      { name: "image", label: "Image", type: "image" },
      title,
      { name: "text", label: "Text", type: "textarea" },
      {
        name: "imageSide",
        label: "Image on the",
        type: "select",
        options: [
          { value: "left", label: "Left" },
          { value: "right", label: "Right" },
        ],
      },
      ...button,
    ],
  },
  richText: {
    label: "Text",
    hint: "Formatted text across the page",
    icon: AlignLeft,
    initial: { title: "", html: "" },
    fields: [title, { name: "html", label: "Text", type: "html" }],
  },
  reviews: {
    label: "Customer reviews",
    hint: "Reviews you marked for the homepage",
    icon: MessageSquareQuote,
    initial: { title: "What customers say", limit: 6 },
    fields: [title, limit()],
  },
  testimonials: {
    label: "Testimonials",
    hint: "Quotes you type in yourself",
    icon: Quote,
    initial: { title: "", items: [] },
    fields: [
      title,
      {
        name: "items",
        label: "Quotes",
        type: "list",
        itemLabel: "quote",
        max: 12,
        hint: "Only use words people really said, with their permission",
        newItem: { quote: "", name: "", detail: "", image: "", rating: 0 },
        fields: [
          { name: "quote", label: "Quote", type: "textarea" },
          { name: "name", label: "Name", half: true },
          {
            name: "detail",
            label: "About them",
            half: true,
            placeholder: "Dhaka",
          },
          {
            name: "rating",
            label: "Stars",
            type: "number",
            max: 5,
            required: true,
            hint: "0 shows no stars",
          },
          { name: "image", label: "Photo", type: "image" },
        ],
      },
    ],
  },
  stats: {
    label: "Numbers",
    hint: "Large figures, such as years open or shops",
    icon: Hash,
    initial: { title: "", items: [] },
    fields: [
      title,
      {
        name: "items",
        label: "Numbers",
        type: "list",
        itemLabel: "number",
        max: 6,
        newItem: { value: "", label: "" },
        fields: [
          { name: "value", label: "Number", placeholder: "12", half: true },
          { name: "label", label: "What it counts", half: true },
        ],
      },
    ],
  },
  benefits: {
    label: "Why shop here",
    hint: "Short promises with an icon",
    icon: BadgeCheck,
    initial: { items: [] },
    fields: [
      {
        name: "items",
        label: "Points",
        type: "list",
        itemLabel: "point",
        max: 4,
        hint: "Only promise what you really offer",
        newItem: { icon: "truck", title: "", text: "" },
        fields: [
          {
            name: "icon",
            label: "Icon",
            type: "select",
            options: [
              ["truck", "Delivery"],
              ["shield", "Safety"],
              ["headset", "Support"],
              ["return", "Returns"],
              ["card", "Payment"],
              ["gift", "Gift"],
              ["store", "Store"],
              ["leaf", "Nature"],
            ].map(([value, label]) => ({ value, label })),
          },
          title,
          { name: "text", label: "Text" },
        ],
      },
    ],
  },
  journal: {
    label: "Journal posts",
    hint: "Your latest posts",
    icon: Newspaper,
    initial: { title: "From the journal", limit: 3 },
    fields: [title, limit()],
  },
  faq: {
    label: "Questions",
    hint: "Questions from your FAQ",
    icon: CircleHelp,
    initial: { title: "Questions", limit: 6, group: "" },
    fields: [
      title,
      limit(),
      {
        name: "group",
        label: "Only this group",
        half: true,
        hint: "Its name under FAQ. Empty shows all.",
      },
    ],
  },
  partners: {
    label: "Partner logos",
    hint: "Logos from Partners",
    icon: Handshake,
    initial: { title: "" },
    fields: [title],
  },
  gallery: {
    label: "Product photo strip",
    hint: "Photos of your newest products",
    icon: Images,
    initial: { title: "", limit: 12 },
    fields: [title, limit("Photos")],
  },
  newsletter: {
    label: "Newsletter",
    hint: "A sign-up form",
    icon: Mail,
    initial: { title: "Subscribe to our newsletter", text: "" },
    fields: [title, { name: "text", label: "Text", type: "textarea" }],
  },
};

/**
 * Fill a LOCAL database with demo data for development and testing.
 *
 *   MONGO_URI=mongodb://127.0.0.1:27017/uomo_dev npm run seed:dev
 *
 * It empties the database first, so it refuses to run against any other host.
 */
require("dotenv").config();
const fs = require("fs/promises");
const path = require("path");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]", "::1"];
const uri = process.env.MONGO_URI || "";
const hosts = (uri.match(/^mongodb:\/\/(?:[^@/]*@)?([^/?]+)/)?.[1] || "").split(
  ",",
);
if (
  !hosts[0] ||
  !hosts.every((host) => LOCAL_HOSTS.includes(host.replace(/:\d+$/, "")))
) {
  console.error("seed-dev only runs against a database on this computer.");
  process.exit(1);
}

// Demo images are written to disk, never to a real Cloudinary account
process.env.UPLOAD_DRIVER = "local";
const { storeImage } = require("../src/utils/cloudinary");
const model = (name) => require(`../src/models/${name}Model`);

const PASSWORD = "Password123!";
const ASSETS = path.resolve(__dirname, "../../uomo-final/src/assets/images");

const random = (() => {
  // A fixed sequence, so every run gives the same shop
  let state = 42;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
})();
const pick = (items) => items[Math.floor(random() * items.length)];

const PRODUCTS = [
  ["Cropped Faux Leather Jacket", "Women", "Jackets", 3490, 4200],
  ["Calvin Shorts", "Men", "Shorts", 1290, 0],
  ["Kirby T-Shirt", "Men", "T-Shirts", 890, 0],
  ["Cableknit Shawl", "Women", "Knitwear", 2150, 2690],
  ["Colorful Jacket", "Women", "Jackets", 2990, 0],
  ["Zessi Dress", "Women", "Dresses", 2450, 0],
  ["Shirt in Botanical Cheetah Print", "Men", "Shirts", 1790, 0],
  ["Cotton Jersey T-Shirt", "Men", "T-Shirts", 690, 950],
  ["Pleated Midi Skirt", "Women", "Skirts", 1890, 0],
  ["Linen Overshirt", "Men", "Shirts", 2290, 0],
  ["Ribbed Knit Sweater", "Women", "Knitwear", 1990, 0],
  ["Straight Leg Jeans", "Men", "Trousers", 2390, 2890],
  ["Kids Striped Tee", "Kids", "T-Shirts", 590, 0],
  ["Kids Denim Dungarees", "Kids", "Trousers", 1390, 0],
  ["Leather Tote Bag", "Accessories", "Bags", 3890, 0],
  ["Wool Blend Scarf", "Accessories", "Scarves", 990, 0],
  ["Canvas Belt", "Accessories", "Belts", 490, 0],
  ["Satin Camisole", "Women", "Tops", 1190, 1490],
];
const DISTRICTS = [
  "Dhaka",
  "Dhaka",
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Gazipur",
];
const NAMES = [
  ["Nadia", "Rahman"],
  ["Tanvir", "Hasan"],
  ["Sadia", "Islam"],
  ["Imran", "Chowdhury"],
  ["Farhana", "Akter"],
  ["Rafiq", "Ahmed"],
  ["Mehnaz", "Karim"],
  ["Arif", "Hossain"],
];

const run = async () => {
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  const [
    User,
    Product,
    Variant,
    Category,
    Subcategory,
    Brand,
    Order,
    Review,
    Journal,
    Banner,
    SpringCollection,
    LimitedEdition,
    CollectionSection,
    Coupon,
    Faq,
    Page,
    Media,
    Branch,
    ContactMessage,
    NewsletterSubscriber,
    Role,
  ] = [
    "user",
    "product",
    "variant",
    "category",
    "subcategory",
    "brand",
    "order",
    "review",
    "journal",
    "banner",
    "springCollection",
    "limitedEdition",
    "collectionSection",
    "coupon",
    "faq",
    "page",
    "media",
    "branch",
    "contactMessage",
    "newsletterSubscriber",
    "role",
  ].map(model);
  await Promise.all(
    Object.values(mongoose.models).map((item) => item.syncIndexes()),
  );

  const image = {};
  for (const file of [
    "product.png",
    "productstwo.png",
    "feaureProducts.png",
    "womencollection.png",
    "mencollection.png",
    "kidscollection.png",
    "countdownBg.png",
    "bannerBg.png",
    "insideBlog.png",
    "singleBlog.png",
    "ssd.png",
    "bannerRightImg.png",
  ]) {
    const buffer = await fs.readFile(path.join(ASSETS, file));
    const stored = await storeImage(buffer, "library");
    image[file.split(".")[0]] = stored.url;
    await Media.create({ ...stored, filename: file, folder: "library" });
  }

  const password = await bcrypt.hash(PASSWORD, 10);
  const { DEFAULT_ROLES, ROLE_VERSION } = require("../src/utils/permissions");
  const roles = await Role.insertMany(
    DEFAULT_ROLES.map((role) => ({ ...role, version: ROLE_VERSION })),
  );
  const roleNamed = (name) => roles.find((role) => role.name === name)._id;
  const admin = await User.create({
    name: "Store Owner",
    email: "admin@example.com",
    password,
    role: "admin",
  });
  await User.create([
    {
      name: "Order Packer",
      email: "packer@example.com",
      password,
      role: "staff",
      staffRole: roleNamed("Order fulfilment"),
    },
    {
      name: "Content Editor",
      email: "editor@example.com",
      password,
      role: "staff",
      staffRole: roleNamed("Content manager"),
    },
    {
      name: "Mina Textiles",
      email: "merchant@example.com",
      password,
      role: "merchant",
      merchantStatus: "approved",
      businessName: "Mina Textiles",
    },
    {
      name: "New Maker",
      email: "applicant@example.com",
      password,
      role: "merchant",
      merchantStatus: "pending",
      businessName: "New Maker Studio",
    },
  ]);
  const customers = [];
  for (const [index, [first, last]] of NAMES.entries()) {
    customers.push(
      await User.create({
        name: `${first} ${last}`,
        email: `${first.toLowerCase()}@example.com`,
        phone: `0171000000${index}`,
        password,
        billingAddress: {
          firstName: first,
          lastName: last,
          streetAddress: `House ${index + 4}, Road 7`,
          city: "Dhanmondi",
          state: "Dhaka",
          country: "BD",
          phone: `0171000000${index}`,
          email: `${first.toLowerCase()}@example.com`,
        },
        createdAt: new Date(Date.now() - (index * 9 + 2) * 86400000),
      }),
    );
  }

  const categories = {};
  for (const [index, [title, file]] of [
    ["Women", "womencollection"],
    ["Men", "mencollection"],
    ["Kids", "kidscollection"],
    ["Accessories", "feaureProducts"],
  ].entries()) {
    categories[title] = await Category.create({
      title,
      image: image[file],
      slotPosition: index + 1,
      displayOrder: index,
    });
  }
  const pairs = new Set(
    PRODUCTS.map(([, category, sub]) => `${category}|${sub}`),
  );
  for (const pair of pairs) {
    const [category, title] = pair.split("|");
    await Subcategory.create({ title, category: categories[category]._id });
  }
  await Brand.create(
    ["Uomo Basics", "Northline", "Atelier 9"].map((name) => ({
      name,
      merchant: admin._id,
      status: "approved",
      isActive: true,
    })),
  );

  const photos = ["product", "productstwo", "womencollection", "mencollection"];
  const products = [];
  for (const [
    index,
    [name, category, subcategory, price, was],
  ] of PRODUCTS.entries()) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const product = await Product.create({
      name,
      slug,
      category,
      subcategory,
      price,
      compareAtPrice: was,
      costPrice: Math.round(price * 0.55),
      sku: `UO-${1001 + index}`,
      brand: pick(["Uomo Basics", "Northline", "Atelier 9"]),
      description: "<p>Demo description for development.</p>",
      images: [0, 1, 2].map((n) => image[photos[(index + n) % photos.length]]),
      stock: [0, 3, 24, 40, 12][index % 5],
      isFeatured: index % 4 === 0,
      merchant: admin._id,
      attributes: [
        { name: "Material", value: "Cotton blend" },
        { name: "Care", value: "Machine wash cold" },
      ],
      createdAt: new Date(Date.now() - index * 3 * 86400000),
    });
    if (!["Accessories"].includes(category)) {
      const variants = [];
      for (const color of ["Black", "Grey"]) {
        for (const size of ["S", "M", "L"]) {
          variants.push(
            await Variant.create({
              product: product._id,
              color,
              size,
              sku: `${product.sku}-${color[0]}${size}`,
              stock: Math.floor(random() * 18),
            }),
          );
        }
      }
      product.variants = variants.map((item) => item._id);
      product.stock = 0;
      await product.save();
    }
    products.push({
      ...product.toObject(),
      options: await Variant.find({ product: product._id }).lean(),
    });
  }

  const statuses = [
    "delivered",
    "delivered",
    "delivered",
    "shipped",
    "processing",
    "pending",
    "cancelled",
  ];
  for (let index = 0; index < 90; index += 1) {
    const customer = pick(customers);
    const [firstName, lastName] = customer.name.split(" ");
    const daysAgo = Math.floor(random() ** 1.4 * 75);
    const createdAt = new Date(
      Date.now() - daysAgo * 86400000 - random() * 40000000,
    );
    const items = Array.from({ length: 1 + Math.floor(random() * 3) }, () => {
      const product = pick(products);
      const option = product.options.length ? pick(product.options) : null;
      return {
        product: product._id,
        productName: product.name,
        image: product.images[0],
        variantId: option ? String(option._id) : "",
        color: option?.color || "",
        size: option?.size || "",
        sku: option?.sku || product.sku,
        quantity: 1 + Math.floor(random() * 2),
        price: product.price,
      };
    });
    const province = pick(DISTRICTS);
    const deliveryCharge = province === "Dhaka" ? 60 : 120;
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const status =
      daysAgo < 4 ? pick(["pending", "processing", "shipped"]) : pick(statuses);
    const address = {
      firstName,
      lastName,
      email: customer.email,
      phone: customer.phone,
      country: "BD",
      streetAddress: `House ${1 + Math.floor(random() * 60)}, Road ${1 + Math.floor(random() * 20)}`,
      city: "",
      province,
      postcode: "",
      formatted: `${province}, BD`,
    };
    const paymentMethod = pick(["cod", "cod", "cod", "bank"]);
    await Order.create({
      user: customer._id,
      items,
      subtotal,
      deliveryCharge,
      total: subtotal + deliveryCharge,
      deliveryZone: province === "Dhaka" ? "inside_dhaka" : "outside_dhaka",
      status,
      paymentMethod,
      paymentStatus:
        status === "delivered" ||
        (paymentMethod === "bank" && status !== "pending")
          ? "paid"
          : "pending",
      billingAddress: address,
      shippingAddressDetails: address,
      shippingAddress: address.formatted,
      timeline: [{ event: "Order placed", createdAt }],
      createdAt,
      updatedAt: createdAt,
    });
  }

  for (const [index, product] of products.slice(0, 8).entries()) {
    const reviewer = customers[index];
    await Review.create({
      product: product._id,
      user: reviewer._id,
      reviewerName: reviewer.name,
      rating: [5, 4, 5, 3, 4, 5, 2, 5][index],
      isVerifiedPurchase: index % 2 === 0,
      comment: "Demo review written by the development seed.",
    });
    await Product.updateOne(
      { _id: product._id },
      { rating: [5, 4, 5, 3, 4, 5, 2, 5][index], reviewCount: 1 },
    );
  }

  await Banner.create({
    bgImage: image.bannerBg,
    title: "Summer Sale Stylish",
    subtitle: "Womens",
  });
  await SpringCollection.create({
    bgImage: image.countdownBg,
    title: "Spring",
    subtitle: "Collection",
    label: "Deal of the week",
    buttonText: "Shop now",
    countdownEndDate: new Date(Date.now() + 12 * 86400000),
  });
  await LimitedEdition.create(
    products
      .slice(3, 10)
      .map((product, order) => ({ product: product._id, order })),
  );
  await CollectionSection.create({
    title: "Knitwear edit",
    slug: "knitwear-edit",
    isHot: true,
    productIds: products.slice(0, 6).map((item) => item._id),
  });
  await Journal.create(
    [
      "How to layer for a mild winter",
      "Caring for knitwear",
      "Five ways to wear a white shirt",
    ].map((title, index) => ({
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      excerpt: "Demo post for development.",
      content: "<p>Demo post for development.</p>",
      category: "Style",
      coverImage: [image.insideBlog, image.singleBlog, image.ssd][index],
      publishedAt: new Date(Date.now() - (index + 1) * 86400000),
    })),
  );
  await Coupon.create([
    {
      code: "WELCOME10",
      description: "10% off a first order",
      type: "percent",
      value: 10,
      maxDiscount: 500,
      perCustomerLimit: 1,
    },
    {
      code: "FREESHIP",
      description: "Free delivery over ৳2,000",
      type: "free_shipping",
      minSubtotal: 2000,
    },
  ]);
  await Faq.create([
    {
      question: "How long does delivery take?",
      answer: "Demo answer for development.",
      group: "Delivery",
    },
    {
      question: "How can I pay?",
      answer: "Demo answer for development.",
      group: "Payment",
      displayOrder: 1,
    },
  ]);
  await Page.create({
    title: "Shipping policy",
    slug: "shipping-policy",
    status: "published",
    publishedAt: new Date(),
    content: "<h2>Delivery areas</h2><p>Demo policy for development.</p>",
  });
  await Branch.create({
    name: "Dhanmondi",
    address: "Road 27, Dhanmondi",
    city: "Dhaka",
    country: "Bangladesh",
    merchant: admin._id,
    isFeatured: true,
    workingHours: "10:00 to 20:00",
  });
  await ContactMessage.create({
    name: "Nadia Rahman",
    email: "nadia@example.com",
    message: "Do you have the shawl in navy?",
  });
  await NewsletterSubscriber.create([
    { email: "nadia@example.com", source: "footer" },
    { email: "arif@example.com", source: "popup" },
  ]);

  console.log(`Seeded ${products.length} products and 90 orders.`);
  console.log(`Sign in with admin@example.com / ${PASSWORD}`);
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

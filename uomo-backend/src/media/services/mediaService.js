const mongoose = require("mongoose");
const Media = require("../../models/mediaModel");
const Product = require("../../models/productModel");
const Variant = require("../../models/variantModel");
const Category = require("../../models/categoryModel");
const Subcategory = require("../../models/subcategoryModel");
const Journal = require("../../models/journalModel");
const Page = require("../../models/pageModel");
const PartnerCompany = require("../../models/partnerCompanyModel");
const Banner = require("../../models/bannerModel");
const SpringCollection = require("../../models/springCollectionModel");
const SiteContent = require("../../models/siteContentModel");
const Order = require("../../models/orderModel");
const User = require("../../models/userModel");
const settingsService = require("../../cms/services/settingsService");
const httpError = require("../../utils/httpError");
const { contains, escapeRegex } = require("../../utils/query");
const {
  storeImage,
  storeFile,
  destroyImage,
} = require("../../utils/cloudinary");
const { detectFileType } = require("../../middlewares/upload");

/**
 * Every place an image address can be saved. `url` fields hold one address,
 * `urls` a list, `html` text that may mention it, and `data` nested content.
 */
const PLACES = [
  {
    model: Product,
    label: "Product",
    title: "name",
    urls: ["images"],
    html: ["description"],
  },
  { model: Variant, urls: ["images"] },
  {
    model: Category,
    label: "Category",
    url: ["image"],
    html: ["description"],
  },
  { model: Subcategory, label: "Subcategory", url: ["image"] },
  {
    model: Journal,
    label: "Journal",
    url: ["coverImage"],
    html: ["content"],
  },
  {
    model: Page,
    label: "Page",
    html: ["content"],
    data: ["sections", "banner", "seo", "draft"],
  },
  { model: PartnerCompany, label: "Partner", title: "name", url: ["logoUrl"] },
  { model: Banner, label: "Banner", url: ["bgImage"] },
  { model: SpringCollection, label: "Deal", url: ["bgImage"] },
  { model: User, label: "Profile", title: "name", url: ["profileImage"] },
  { model: SiteContent, data: ["data", "draft"] },
];

const scope = (user) =>
  user.role === "merchant" ? { uploadedBy: user.id } : {};

const cleanFolder = (value) =>
  String(value || "")
    .replace(/[^\p{L}\p{M}\p{N} _-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40) || "library";

const listMedia = async (
  { search, folder, kind, missing },
  { page, limit, skip, sort },
  user,
) => {
  // Merchants see only what they uploaded
  const filter = scope(user);
  if (folder) filter.folder = folder;
  if (kind === "file") filter.kind = "file";
  if (kind === "image") filter.kind = { $ne: "file" };
  if (missing === "alt") {
    filter.kind = { $ne: "file" };
    filter.alt = { $in: ["", null] };
  }
  if (search) {
    filter.$or = [{ filename: contains(search) }, { alt: contains(search) }];
  }
  const [items, total] = await Promise.all([
    Media.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Media.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

const listFolders = async (user) => {
  const match = scope(user);
  const rows = await Media.aggregate([
    { $match: match },
    { $group: { _id: "$folder", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  return rows.map((row) => ({ name: row._id || "library", count: row.count }));
};

const store = (file, folder) =>
  detectFileType(file.buffer) === "application/pdf"
    ? storeFile(file.buffer, folder)
    : storeImage(file.buffer, folder);

const uploadMedia = async (files, folder, user) => {
  const items = [];
  for (const file of files) {
    const stored = await store(file, "library");
    items.push(
      await Media.create({
        ...stored,
        // Multer reads names as latin1; browsers send UTF-8
        filename: Buffer.from(file.originalname, "latin1").toString("utf8"),
        folder: cleanFolder(folder),
        uploadedBy: user.id,
      }),
    );
  }
  return items;
};

const getMedia = async (id) => {
  const media = await Media.findById(id).lean();
  if (!media) throw httpError(404, "File not found");
  return media;
};

const updateMedia = async (id, changes) => {
  const data = { ...changes };
  if (data.folder !== undefined) data.folder = cleanFolder(data.folder);
  const item = await Media.findByIdAndUpdate(id, data, {
    returnDocument: "after",
  }).lean();
  if (!item) throw httpError(404, "File not found");
  return item;
};

const moveMedia = async (ids, folder) => {
  const target = cleanFolder(folder);
  await Media.updateMany({ _id: { $in: ids } }, { folder: target });
  return target;
};

const mentions = ({ url = [], urls = [], html = [] }, address) => {
  const inText = new RegExp(escapeRegex(address));
  return [
    ...[...url, ...urls].map((field) => ({ [field]: address })),
    ...html.map((field) => ({ [field]: inText })),
  ];
};

const holds = (doc, fields, address) =>
  JSON.stringify(fields.map((field) => doc[field])).includes(address);

/** Where a file is used, so nobody deletes a picture that is on the site. */
const findUsage = async (id) => {
  const { url } = await getMedia(id);
  const usage = await Promise.all(
    PLACES.map(
      async ({ model, label, title = "title", data = [], ...place }) => {
        const direct = mentions(place, url);
        const docs = direct.length
          ? await model.find({ $or: direct }).lean()
          : [];
        // Sections are nested freely, so they are searched here
        const nested = data.length
          ? (await model.find().lean()).filter((doc) => holds(doc, data, url))
          : [];
        const found = [
          ...new Map(
            [...docs, ...nested].map((doc) => [String(doc._id), doc]),
          ).values(),
        ];
        if (model === Variant) {
          const products = await Product.find({
            _id: { $in: found.map((doc) => doc.product) },
          })
            .select("name")
            .lean();
          return products.map((item) => `Product: ${item.name}`);
        }
        if (model === SiteContent) {
          return found.map((doc) =>
            doc.key === "home" ? "Homepage" : "Store settings",
          );
        }
        return found.map((doc) => `${label}: ${doc[title] || "Untitled"}`);
      },
    ),
  );
  return [...new Set(usage.flat())];
};

/** Past orders keep showing the picture the customer saw. */
const removeFile = async (url) => {
  if (await Order.exists({ "items.image": url })) return;
  await destroyImage(url).catch((error) =>
    console.error("Image cleanup failed:", error.message),
  );
};

const deleteMedia = async (id) => {
  const usage = await findUsage(id);
  if (usage.length) {
    throw httpError(
      409,
      `This file is still used in ${usage.length} ${usage.length === 1 ? "place" : "places"}. Replace it there first.`,
    );
  }
  const media = await Media.findByIdAndDelete(id).lean();
  await removeFile(media.url);
  return media;
};

const swapAddress = async (place, from, to, session) => {
  const { model, url = [], urls = [], html = [], data = [] } = place;
  for (const field of url) {
    await model.updateMany({ [field]: from }, { [field]: to }, { session });
  }
  for (const field of urls) {
    await model.updateMany(
      { [field]: from },
      { $set: { [`${field}.$[item]`]: to } },
      { arrayFilters: [{ item: from }], session },
    );
  }
  for (const field of html) {
    const docs = await model
      .find({ [field]: new RegExp(escapeRegex(from)) })
      .select(field)
      .session(session)
      .lean();
    for (const doc of docs) {
      await model.updateOne(
        { _id: doc._id },
        { [field]: doc[field].replaceAll(from, to) },
        { session },
      );
    }
  }
  if (!data.length) return;
  const docs = await model.find().select(data).session(session).lean();
  for (const doc of docs) {
    const changed = data.filter((field) => holds(doc, [field], from));
    if (changed.length) {
      const set = Object.fromEntries(
        changed.map((field) => [
          field,
          JSON.parse(JSON.stringify(doc[field]).replaceAll(from, to)),
        ]),
      );
      await model.updateOne({ _id: doc._id }, { $set: set }, { session });
    }
  }
};

/**
 * Put a new file in place of an old one, everywhere it is used. The new file
 * gets a new address, so no browser or CDN keeps showing the old one.
 */
const replaceMedia = async (id, file) => {
  const media = await getMedia(id);
  const isFile = detectFileType(file.buffer) === "application/pdf";
  if (isFile !== (media.kind === "file")) {
    throw httpError(
      400,
      isFile
        ? "Choose a picture to replace a picture"
        : "Choose a PDF to replace a PDF",
    );
  }
  const stored = await store(file, "library");
  try {
    await mongoose.connection.transaction(async (session) => {
      for (const place of PLACES) {
        await swapAddress(place, media.url, stored.url, session);
      }
      await Media.updateOne({ _id: id }, stored, { session });
    });
  } catch (error) {
    await destroyImage(stored.url).catch(() => undefined);
    throw error;
  }
  settingsService.clearCache();
  await removeFile(media.url);
  return getMedia(id);
};

module.exports = {
  listMedia,
  listFolders,
  uploadMedia,
  updateMedia,
  moveMedia,
  findUsage,
  deleteMedia,
  replaceMedia,
};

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
const httpError = require("../../utils/httpError");
const { contains, escapeRegex } = require("../../utils/query");
const { uploadImage, destroyImage } = require("../../utils/cloudinary");
const { detectImageType } = require("../../middlewares/upload");

const listMedia = async (
  { search, folder },
  { page, limit, skip, sort },
  user,
) => {
  // Merchants see only what they uploaded
  const filter = user.role === "merchant" ? { uploadedBy: user.id } : {};
  if (folder) filter.folder = folder;
  if (search) {
    filter.$or = [{ filename: contains(search) }, { alt: contains(search) }];
  }
  const [items, total] = await Promise.all([
    Media.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Media.countDocuments(filter),
  ]);
  return { items, total, page, limit };
};

const uploadMedia = async (files, folder, user) => {
  const target =
    String(folder || "library").replace(/[^\w-]/g, "") || "library";
  const items = [];
  for (const file of files) {
    const url = await uploadImage(file, target);
    items.push(
      await Media.create({
        url,
        // Multer reads names as latin1; browsers send UTF-8
        filename: Buffer.from(file.originalname, "latin1").toString("utf8"),
        folder: target,
        mimeType: detectImageType(file.buffer),
        size: file.size,
        uploadedBy: user.id,
      }),
    );
  }
  return items;
};

/** Where an image is used, so nobody deletes a picture that is on the site. */
const findUsage = async (id) => {
  const media = await Media.findById(id).lean();
  if (!media) throw httpError(404, "Image not found");
  const { url } = media;
  const inHtml = new RegExp(escapeRegex(url));

  const [variants, ...groups] = await Promise.all([
    Variant.distinct("product", { images: url }),
    Category.find({ image: url }).select("title").lean(),
    Subcategory.find({ image: url }).select("title").lean(),
    Journal.find({ $or: [{ coverImage: url }, { content: inHtml }] })
      .select("title")
      .lean(),
    Page.find({ content: inHtml }).select("title").lean(),
    PartnerCompany.find({ logoUrl: url }).select("name").lean(),
    Banner.find({ bgImage: url }).select("title").lean(),
    SpringCollection.find({ bgImage: url }).select("title").lean(),
  ]);
  const products = await Product.find({
    $or: [{ images: url }, { _id: { $in: variants } }, { description: inHtml }],
  })
    .select("name")
    .lean();
  const site = (await SiteContent.find().lean()).filter((item) =>
    JSON.stringify([item.data, item.draft]).includes(url),
  );

  const labels = [
    "Category",
    "Subcategory",
    "Journal",
    "Page",
    "Partner",
    "Banner",
    "Deal",
  ];
  return [
    ...products.map((item) => `Product: ${item.name}`),
    ...groups.flatMap((items, index) =>
      items.map(
        (item) => `${labels[index]}: ${item.title || item.name || "Untitled"}`,
      ),
    ),
    ...site.map((item) =>
      item.key === "home" ? "Homepage" : "Store settings",
    ),
  ];
};

const deleteMedia = async (id) => {
  const usage = await findUsage(id);
  if (usage.length) {
    throw httpError(
      409,
      `This image is still used in ${usage.length} ${usage.length === 1 ? "place" : "places"}. Replace it there first.`,
    );
  }
  const media = await Media.findByIdAndDelete(id);
  await destroyImage(media.url).catch((error) =>
    console.error("Image cleanup failed:", error.message),
  );
};

module.exports = { listMedia, uploadMedia, findUsage, deleteMedia };

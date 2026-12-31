const Journal = require("../../models/journalModel");
const { prepareHtml } = require("../../media/services/mediaInfoService");
const { contains } = require("../../utils/query");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

const buildSearchFilter = ({ isActive, category, search, isPublic } = {}) => {
  const filter = {};

  if (typeof isActive === "boolean") {
    filter.isActive = isActive;
  }

  // Posts dated in the future wait for their day
  if (isPublic) filter.publishedAt = { $lte: new Date() };

  if (category) {
    filter.category = category;
  }

  if (search) {
    filter.$or = [
      { title: contains(search) },
      { excerpt: contains(search) },
      { content: contains(search) },
      { category: contains(search) },
    ];
  }

  return filter;
};

const listJournals = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-publishedAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Journal.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Journal.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getJournalById = async (id) => Journal.findById(id).lean();

const getJournalBySlug = async (slug) => Journal.findOne({ slug }).lean();

const createJournal = async (payload) => {
  const data = { ...payload };
  if (data.content !== undefined) {
    data.content = await prepareHtml(data.content);
  }

  if (data.coverImage) {
    data.coverImage = await uploadImage(data.coverImage, "journals");
  }

  return Journal.create(data);
};

const updateJournal = async (id, payload) => {
  const existing = await Journal.findById(id).lean();
  if (!existing) return null;

  const data = { ...payload };
  if (data.content !== undefined) {
    data.content = await prepareHtml(data.content);
  }

  if (
    data.coverImage &&
    existing.coverImage &&
    existing.coverImage !== data.coverImage
  ) {
    await deleteImageByUrl(existing.coverImage);
  }

  if (data.coverImage) {
    data.coverImage = await uploadImage(data.coverImage, "journals");
  }

  return Journal.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
};

const deleteJournal = async (id) => {
  const existing = await Journal.findById(id);
  if (!existing) return null;

  if (existing.coverImage) {
    await deleteImageByUrl(existing.coverImage);
  }

  return Journal.findByIdAndDelete(id);
};

module.exports = {
  buildSearchFilter,
  listJournals,
  getJournalById,
  getJournalBySlug,
  createJournal,
  updateJournal,
  deleteJournal,
};

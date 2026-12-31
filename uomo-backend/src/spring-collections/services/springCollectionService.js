const SpringCollection = require("../../models/springCollectionModel");
const { uploadImage, deleteImageByUrl } = require("../../utils/cloudinary");

const listSpringCollections = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    SpringCollection.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    SpringCollection.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getSpringCollectionById = async (id) =>
  SpringCollection.findById(id).lean();

const createSpringCollection = async (payload) => {
  const data = { ...payload };

  if (payload.bgImage) {
    data.bgImage = await uploadImage(payload.bgImage, "spring-collections");
  }

  return SpringCollection.create(data);
};

const updateSpringCollection = async (id, payload) => {
  const data = { ...payload };
  const existing = await SpringCollection.findById(id).lean();
  if (!existing) return null;

  if (
    payload.bgImage &&
    existing.bgImage &&
    existing.bgImage !== payload.bgImage
  ) {
    await deleteImageByUrl(existing.bgImage);
  }

  if (payload.bgImage) {
    data.bgImage = await uploadImage(payload.bgImage, "spring-collections");
  }

  return SpringCollection.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
};

const deleteSpringCollection = async (id) => {
  const existing = await SpringCollection.findById(id);
  if (!existing) return null;

  if (existing.bgImage) {
    await deleteImageByUrl(existing.bgImage);
  }

  return SpringCollection.findByIdAndDelete(id);
};

module.exports = {
  listSpringCollections,
  getSpringCollectionById,
  createSpringCollection,
  updateSpringCollection,
  deleteSpringCollection,
};

const LimitedEdition = require("../../models/limitedEditionModel");

const listLimitedEditions = async (filter = {}, options = {}) => {
  const { page = 1, limit = 50, sort = "order" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    LimitedEdition.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate("product")
      .lean(),
    LimitedEdition.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getLimitedEditionById = async (id) =>
  LimitedEdition.findById(id).populate("product").lean();

const createLimitedEdition = async (payload) => {
  const doc = await LimitedEdition.create(payload);
  return LimitedEdition.findById(doc._id).populate("product").lean();
};

const updateLimitedEdition = async (id, payload) => {
  const existing = await LimitedEdition.findById(id).lean();
  if (!existing) return null;

  return LimitedEdition.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate("product")
    .lean();
};

const deleteLimitedEdition = async (id) => {
  const existing = await LimitedEdition.findById(id);
  if (!existing) return null;
  return LimitedEdition.findByIdAndDelete(id);
};

module.exports = {
  listLimitedEditions,
  getLimitedEditionById,
  createLimitedEdition,
  updateLimitedEdition,
  deleteLimitedEdition,
};

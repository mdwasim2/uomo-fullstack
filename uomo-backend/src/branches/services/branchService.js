const Branch = require("../../models/branchModel");

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const resolveLocationTitle = (branch) => {
  if (branch.city) {
    return `Store in ${branch.city}`;
  }

  return branch.name?.startsWith("Store in ")
    ? branch.name
    : `Store in ${branch.name}`;
};

const buildMapQuery = (branch) =>
  [branch.address, branch.city, branch.country].filter(Boolean).join(", ");

const mapStoreLocation = (branch) => {
  const mapQuery = buildMapQuery(branch);
  const encodedQuery = encodeURIComponent(mapQuery);

  return {
    _id: branch._id,
    id: String(branch._id),
    name: branch.name,
    title: resolveLocationTitle(branch),
    address: branch.address,
    city: branch.city || "",
    country: branch.country || "",
    phone: branch.phone || "",
    email: branch.email || "",
    workingHours: branch.workingHours || "",
    mapEmbedUrl:
      branch.mapEmbedUrl ||
      (mapQuery
        ? `https://www.google.com/maps?q=${encodedQuery}&output=embed`
        : ""),
    mapLink:
      branch.mapLink ||
      (mapQuery
        ? `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`
        : ""),
    coordinates: branch.coordinates || null,
    isFeatured: Boolean(branch.isFeatured),
  };
};

const listBranches = async (filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Branch.find(filter)
      .populate("merchant", "name businessName")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Branch.countDocuments(filter),
  ]);

  return { items, total, page, limit };
};

const getBranchById = async (id) =>
  Branch.findById(id).populate("merchant", "name businessName").lean();

const createBranch = async (payload) => Branch.create(payload);

const updateBranch = async (id, payload) =>
  Branch.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

const deleteBranch = async (id) => Branch.findByIdAndDelete(id);

const getBranchesByMerchant = async (merchantId, filter = {}, options = {}) => {
  const { page = 1, limit = 20, sort = "-createdAt" } = options;
  const skip = (page - 1) * limit;

  const query = { merchant: merchantId, ...filter };

  const [items, total] = await Promise.all([
    Branch.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Branch.countDocuments(query),
  ]);

  return { items, total, page, limit };
};

const listStoreLocations = async (options = {}) => {
  const { search = "", city = "", country = "", limit = 100 } = options;

  const filter = { isActive: true };

  if (city) {
    filter.city = { $regex: escapeRegex(city), $options: "i" };
  }

  if (country) {
    filter.country = { $regex: escapeRegex(country), $options: "i" };
  }

  if (search) {
    const matcher = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [
      { name: matcher },
      { address: matcher },
      { city: matcher },
      { country: matcher },
    ];
  }

  const [items, total] = await Promise.all([
    Branch.find(filter)
      .sort({ isFeatured: -1, city: 1, name: 1 })
      .limit(limit)
      .lean(),
    Branch.countDocuments(filter),
  ]);

  return {
    items: items.map(mapStoreLocation),
    total,
    limit,
  };
};

module.exports = {
  listBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
  getBranchesByMerchant,
  listStoreLocations,
};

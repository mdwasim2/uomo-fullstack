const User = require("../../models/userModel");
const Role = require("../../models/roleModel");
const authService = require("../../auth/services/authService");
const httpError = require("../../utils/httpError");
const { DEFAULT_ROLES } = require("../../utils/permissions");

const STAFF_FIELDS = "name email phone role staffRole isActive createdAt";

/** The starter roles appear the first time anyone opens the page. */
const listRoles = async () => {
  if (!(await Role.estimatedDocumentCount())) {
    await Role.insertMany(DEFAULT_ROLES);
  }
  const [roles, counts] = await Promise.all([
    Role.find().sort("name").lean(),
    User.aggregate([
      { $match: { role: "staff" } },
      { $group: { _id: "$staffRole", count: { $sum: 1 } } },
    ]),
  ]);
  const byRole = new Map(counts.map((item) => [String(item._id), item.count]));
  return roles.map((role) => ({
    ...role,
    memberCount: byRole.get(String(role._id)) || 0,
  }));
};

const saveRole = async (id, payload) => {
  const role = id
    ? await Role.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
      })
    : await Role.create(payload);
  if (!role) throw httpError(404, "Role not found");
  return role;
};

const deleteRole = async (id) => {
  const members = await User.countDocuments({ staffRole: id });
  if (members) {
    throw httpError(409, "Move this role's members to another role first");
  }
  if (!(await Role.findByIdAndDelete(id)))
    throw httpError(404, "Role not found");
};

const listStaff = async () =>
  User.find({ role: { $in: ["admin", "staff"] } })
    .select(STAFF_FIELDS)
    .populate("staffRole", "name")
    .sort("role name")
    .lean();

const assertRole = async ({ role, staffRole }) => {
  if (role === "staff" && !(await Role.exists({ _id: staffRole }))) {
    throw httpError(400, "Choose a role");
  }
};

const createStaff = async ({ name, email, password, role, staffRole }) => {
  await assertRole({ role, staffRole });
  authService.assertPassword(password);
  const normalized = authService.normalizeEmail(email);
  const existing = await User.findOne({ email: normalized }).lean();
  if (existing) {
    throw httpError(409, "An account already uses this email");
  }
  const user = await User.create({
    name,
    email: normalized,
    password: await authService.hashPassword(password),
    role,
    staffRole: role === "staff" ? staffRole : undefined,
  });
  return User.findById(user._id)
    .select(STAFF_FIELDS)
    .populate("staffRole", "name")
    .lean();
};

const assertAnotherAdmin = async (id) => {
  const others = await User.countDocuments({
    role: "admin",
    isActive: true,
    _id: { $ne: id },
  });
  if (!others)
    throw httpError(400, "The store needs at least one administrator");
};

const updateStaff = async (id, changes, actor) => {
  const user = await User.findOne({
    _id: id,
    role: { $in: ["admin", "staff"] },
  }).lean();
  if (!user) throw httpError(404, "Staff member not found");
  if (
    String(id) === String(actor.id) &&
    (changes.role || changes.isActive === false)
  ) {
    throw httpError(400, "You cannot change your own access");
  }
  const role = changes.role || user.role;
  const staffRole = changes.staffRole || user.staffRole;
  await assertRole({ role, staffRole });
  const losesAdmin =
    user.role === "admin" && (role !== "admin" || changes.isActive === false);
  if (losesAdmin) await assertAnotherAdmin(id);

  const set = { role };
  if (changes.name) set.name = changes.name;
  if (changes.isActive !== undefined) set.isActive = changes.isActive;
  if (changes.password) {
    authService.assertPassword(changes.password);
    set.password = await authService.hashPassword(changes.password);
  }
  await User.updateOne(
    { _id: id },
    role === "staff"
      ? { $set: { ...set, staffRole } }
      : { $set: set, $unset: { staffRole: 1 } },
  );
  if (changes.password || changes.isActive === false) {
    await authService.endAllSessions(id);
  }
  return User.findById(id)
    .select(STAFF_FIELDS)
    .populate("staffRole", "name")
    .lean();
};

/** Remove dashboard access; the person keeps an ordinary customer account. */
const removeStaff = async (id, actor) => {
  if (String(id) === String(actor.id)) {
    throw httpError(400, "You cannot remove your own access");
  }
  const user = await User.findOne({
    _id: id,
    role: { $in: ["admin", "staff"] },
  });
  if (!user) throw httpError(404, "Staff member not found");
  if (user.role === "admin") await assertAnotherAdmin(id);
  await User.updateOne(
    { _id: id },
    { $set: { role: "user" }, $unset: { staffRole: 1 } },
  );
  await authService.endAllSessions(id);
};

module.exports = {
  listRoles,
  saveRole,
  deleteRole,
  listStaff,
  createStaff,
  updateStaff,
  removeStaff,
};

const User = require("../../models/userModel");
const Role = require("../../models/roleModel");
const authService = require("../../auth/services/authService");
const httpError = require("../../utils/httpError");
const {
  DEFAULT_ROLES,
  ROLE_VERSION,
  rolePermissions,
  hasPermission,
} = require("../../utils/permissions");
const { sendResetLink } = require("../../auth/services/passwordResetService");

const STAFF_FIELDS =
  "name email phone role staffRole isActive lastLoginAt createdAt";

/**
 * Nobody can hand out, or take over, more access than they have themselves.
 * Super admins (account role "admin") may do everything.
 */
const holdsAll = (actor, permissions) =>
  permissions.every((key) => hasPermission(actor, key));

const assertMayManage = (actor, member) => {
  if (actor.role === "admin") return;
  if (
    member.role === "admin" ||
    !holdsAll(actor, rolePermissions(member.staffRole))
  ) {
    throw httpError(403, "This person has more access than you");
  }
};

const assertMayGrant = (actor, permissions) => {
  if (!holdsAll(actor, permissions)) {
    throw httpError(403, "You can only give access that you have yourself");
  }
};

const findMember = async (id) => {
  const user = await User.findOne({
    _id: id,
    role: { $in: ["admin", "staff"] },
  })
    .select(STAFF_FIELDS)
    .populate("staffRole", "name permissions version")
    .lean();
  if (!user) throw httpError(404, "Staff member not found");
  return user;
};

/** The starter roles appear the first time anyone opens the page. */
const listRoles = async () => {
  if (!(await Role.estimatedDocumentCount())) {
    await Role.insertMany(
      DEFAULT_ROLES.map((role) => ({ ...role, version: ROLE_VERSION })),
    );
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
    permissions: rolePermissions(role),
    memberCount: byRole.get(String(role._id)) || 0,
  }));
};

const saveRole = async (id, payload, actor) => {
  assertMayGrant(actor, payload.permissions);
  const data = { ...payload, version: ROLE_VERSION };
  if (!id) return Role.create(data);

  const existing = await Role.findById(id).lean();
  if (!existing) throw httpError(404, "Role not found");
  assertMayGrant(actor, rolePermissions(existing));
  if (actor.role !== "admin" && actor.roleName === existing.name) {
    throw httpError(400, "You cannot change your own role");
  }
  return Role.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });
};

const deleteRole = async (id, actor) => {
  const role = await Role.findById(id).lean();
  if (!role) throw httpError(404, "Role not found");
  assertMayGrant(actor, rolePermissions(role));
  if (await User.countDocuments({ staffRole: id })) {
    throw httpError(409, "Move this role's members to another role first");
  }
  await Role.deleteOne({ _id: id });
  return role;
};

const publicMember = (id) =>
  User.findById(id).select(STAFF_FIELDS).populate("staffRole", "name").lean();

const listStaff = async () =>
  User.find({ role: { $in: ["admin", "staff"] } })
    .select(STAFF_FIELDS)
    .populate("staffRole", "name")
    .sort("role name")
    .lean();

/** Check the access someone is about to get. */
const assertAccess = async ({ role, staffRole }, actor) => {
  if (role === "admin") {
    if (actor.role !== "admin") {
      throw httpError(403, "Only a super admin can add another one");
    }
    return;
  }
  const chosen = staffRole && (await Role.findById(staffRole).lean());
  if (!chosen) throw httpError(400, "Choose a role");
  assertMayGrant(actor, rolePermissions(chosen));
};

const assertEmailFree = async (email, exceptId) => {
  if (await User.exists({ email, _id: { $ne: exceptId } })) {
    throw httpError(409, "An account already uses this email");
  }
};

const createStaff = async (
  { name, email, phone, password, role, staffRole },
  actor,
) => {
  await assertAccess({ role, staffRole }, actor);
  authService.assertPassword(password);
  const normalized = authService.normalizeEmail(email);
  await assertEmailFree(normalized);
  const user = await User.create({
    name,
    email: normalized,
    phone: phone ? authService.normalizePhone(phone) : undefined,
    password: await authService.hashPassword(password),
    role,
    staffRole: role === "staff" ? staffRole : undefined,
  });
  return publicMember(user._id);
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
  const user = await findMember(id);
  const isSelf = String(id) === String(actor.id);
  if (isSelf && (changes.role || changes.isActive === false)) {
    throw httpError(400, "You cannot change your own access");
  }
  if (!isSelf) assertMayManage(actor, user);

  const role = changes.role || user.role;
  const staffRole = changes.staffRole || user.staffRole?._id;
  if (!isSelf) await assertAccess({ role, staffRole }, actor);
  const losesAdmin =
    user.role === "admin" && (role !== "admin" || changes.isActive === false);
  if (losesAdmin) await assertAnotherAdmin(id);

  const set = { role };
  const unset = {};
  if (changes.name) set.name = changes.name;
  if (changes.email) {
    set.email = authService.normalizeEmail(changes.email);
    await assertEmailFree(set.email, id);
  }
  // Phone numbers are unique, so an empty one is removed instead of saved
  if (changes.phone) set.phone = authService.normalizePhone(changes.phone);
  else if (changes.phone === "") unset.phone = 1;
  if (changes.isActive !== undefined) set.isActive = changes.isActive;
  if (changes.password) {
    authService.assertPassword(changes.password);
    set.password = await authService.hashPassword(changes.password);
  }
  if (isSelf) delete set.role;
  else if (role === "staff") set.staffRole = staffRole;
  else unset.staffRole = 1;

  await User.updateOne({ _id: id }, { $set: set, $unset: unset });
  if (changes.password || changes.isActive === false) {
    await authService.endAllSessions(id);
  }
  return publicMember(id);
};

/** Remove dashboard access; the person keeps an ordinary customer account. */
const removeStaff = async (id, actor) => {
  if (String(id) === String(actor.id)) {
    throw httpError(400, "You cannot remove your own access");
  }
  const user = await findMember(id);
  assertMayManage(actor, user);
  if (user.role === "admin") await assertAnotherAdmin(id);
  await User.updateOne(
    { _id: id },
    { $set: { role: "user" }, $unset: { staffRole: 1 } },
  );
  await authService.endAllSessions(id);
  return user;
};

/** Email a link to choose a new password, so nobody else ever knows it. */
const emailPasswordReset = async (id, actor) => {
  const user = await findMember(id);
  assertMayManage(actor, user);
  if (user.isActive === false) {
    throw httpError(400, "Turn the account on first");
  }
  await sendResetLink(user);
  return user;
};

const signOutEverywhere = async (id, actor) => {
  const user = await findMember(id);
  assertMayManage(actor, user);
  await authService.endAllSessions(id);
  return user;
};

module.exports = {
  listRoles,
  saveRole,
  deleteRole,
  listStaff,
  createStaff,
  updateStaff,
  removeStaff,
  emailPasswordReset,
  signOutEverywhere,
};

const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const staffService = require("../services/staffService");
const ActivityLog = require("../../models/activityLogModel");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const {
  parseListOptions,
  parseDateRange,
  assertObjectId,
} = require("../../utils/query");
const {
  PERMISSION_GROUPS,
  ALL_PERMISSIONS,
  DEFAULT_ROLES,
} = require("../../utils/permissions");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
router.use(protect);
const manage = can("staff.manage");

const roleSchema = z.object({
  name: z.string().trim().min(1, "Name the role").max(60),
  description: z.string().trim().max(200).default(""),
  permissions: z
    .array(z.enum(ALL_PERMISSIONS))
    .min(1, "Choose at least one permission"),
});

router.get(
  "/roles",
  manage,
  asyncHandler(async (_req, res) => {
    res.json({
      items: await staffService.listRoles(),
      permissionGroups: PERMISSION_GROUPS,
      templates: DEFAULT_ROLES,
    });
  }),
);
router.post(
  "/roles",
  manage,
  validate(roleSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await staffService.saveRole(null, req.body, req.user));
  }),
);
router.put(
  "/roles/:id",
  manage,
  validate(roleSchema),
  asyncHandler(async (req, res) => {
    res.json(
      await staffService.saveRole(
        assertObjectId(req.params.id),
        req.body,
        req.user,
      ),
    );
  }),
);
router.delete(
  "/roles/:id",
  manage,
  asyncHandler(async (req, res) => {
    const role = await staffService.deleteRole(
      assertObjectId(req.params.id),
      req.user,
    );
    res.locals.subject = role.name;
    res.json({ message: "Role deleted" });
  }),
);

router.get(
  "/activity",
  can("activity.view"),
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parseListOptions(req.query, { limit: 50 });
    const { user, area } = req.query;
    const createdAt = parseDateRange(req.query);
    const filter = {
      ...(user && { user: assertObjectId(user, "user") }),
      ...(area && { area }),
      ...(createdAt && { createdAt }),
    };
    const [items, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort("-createdAt")
        .skip(skip)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(filter),
    ]);
    res.json({ items, total, page, limit });
  }),
);

router.get(
  "/",
  manage,
  asyncHandler(async (_req, res) => {
    const items = await staffService.listStaff();
    res.json({ items, total: items.length });
  }),
);
router.post(
  "/",
  manage,
  validate(
    z.object({
      name: z.string().trim().min(1, "Enter a name").max(100),
      email: z.email("Enter a valid email"),
      phone: z.string().trim().max(40).optional(),
      password: z.string().min(8, "Use at least 8 characters").max(200),
      role: z.enum(["admin", "staff"]),
      staffRole: objectId.optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.status(201).json(await staffService.createStaff(req.body, req.user));
  }),
);
router.put(
  "/:id",
  manage,
  validate(
    z.object({
      name: z.string().trim().min(1).max(100).optional(),
      email: z.email("Enter a valid email").optional(),
      phone: z.string().trim().max(40).optional(),
      role: z.enum(["admin", "staff"]).optional(),
      staffRole: objectId.optional(),
      isActive: z.boolean().optional(),
      password: z
        .string()
        .min(8, "Use at least 8 characters")
        .max(200)
        .optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.json(
      await staffService.updateStaff(
        assertObjectId(req.params.id),
        req.body,
        req.user,
      ),
    );
  }),
);
router.delete(
  "/:id",
  manage,
  asyncHandler(async (req, res) => {
    const member = await staffService.removeStaff(
      assertObjectId(req.params.id),
      req.user,
    );
    res.locals.subject = member.name;
    res.json({ message: "Access removed" });
  }),
);
router.post(
  "/:id/password-reset",
  manage,
  asyncHandler(async (req, res) => {
    const member = await staffService.emailPasswordReset(
      assertObjectId(req.params.id),
      req.user,
    );
    res.locals.subject = member.name;
    res.json({ message: `A reset link was sent to ${member.email}` });
  }),
);
router.post(
  "/:id/sign-out",
  manage,
  asyncHandler(async (req, res) => {
    const member = await staffService.signOutEverywhere(
      assertObjectId(req.params.id),
      req.user,
    );
    res.locals.subject = member.name;
    res.json({ message: "Signed out everywhere" });
  }),
);

module.exports = router;

const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const staffService = require("../services/staffService");
const ActivityLog = require("../../models/activityLogModel");
const validate = require("../../middlewares/validate");
const { protect, admin } = require("../../middlewares/authMiddleware");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const {
  PERMISSION_GROUPS,
  ALL_PERMISSIONS,
} = require("../../utils/permissions");
const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
router.use(protect, admin);

const roleSchema = z.object({
  name: z.string().trim().min(1, "Name the role").max(60),
  description: z.string().trim().max(200).default(""),
  permissions: z
    .array(z.enum(ALL_PERMISSIONS))
    .min(1, "Choose at least one permission"),
});

router.get(
  "/roles",
  asyncHandler(async (_req, res) => {
    res.json({
      items: await staffService.listRoles(),
      permissionGroups: PERMISSION_GROUPS,
    });
  }),
);
router.post(
  "/roles",
  validate(roleSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await staffService.saveRole(null, req.body));
  }),
);
router.put(
  "/roles/:id",
  validate(roleSchema),
  asyncHandler(async (req, res) => {
    res.json(
      await staffService.saveRole(assertObjectId(req.params.id), req.body),
    );
  }),
);
router.delete(
  "/roles/:id",
  asyncHandler(async (req, res) => {
    await staffService.deleteRole(assertObjectId(req.params.id));
    res.json({ message: "Role deleted" });
  }),
);

router.get(
  "/activity",
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parseListOptions(req.query, { limit: 50 });
    const filter = req.query.user
      ? { user: assertObjectId(req.query.user, "user") }
      : {};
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
  asyncHandler(async (_req, res) => {
    const items = await staffService.listStaff();
    res.json({ items, total: items.length });
  }),
);
router.post(
  "/",
  validate(
    z.object({
      name: z.string().trim().min(1, "Enter a name").max(100),
      email: z.email("Enter a valid email"),
      password: z.string().min(8, "Use at least 8 characters").max(200),
      role: z.enum(["admin", "staff"]),
      staffRole: objectId.optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.status(201).json(await staffService.createStaff(req.body));
  }),
);
router.put(
  "/:id",
  validate(
    z.object({
      name: z.string().trim().min(1).max(100).optional(),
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
  asyncHandler(async (req, res) => {
    await staffService.removeStaff(assertObjectId(req.params.id), req.user);
    res.json({ message: "Access removed" });
  }),
);

module.exports = router;

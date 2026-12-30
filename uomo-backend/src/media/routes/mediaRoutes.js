const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const Media = require("../../models/mediaModel");
const mediaService = require("../services/mediaService");
const validate = require("../../middlewares/validate");
const httpError = require("../../utils/httpError");
const { imageUpload } = require("../../middlewares/upload");
const {
  protect,
  can,
  dashboardUser,
} = require("../../middlewares/authMiddleware");
const { parseListOptions, assertObjectId } = require("../../utils/query");

const router = express.Router();
router.use(protect, dashboardUser);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(
      await mediaService.listMedia(
        req.query,
        parseListOptions(req.query, { limit: 48 }),
        req.user,
      ),
    );
  }),
);
router.post(
  "/",
  imageUpload.array("files", 20),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) throw httpError(400, "Choose at least one image");
    res.status(201).json({
      items: await mediaService.uploadMedia(
        req.files,
        req.body.folder,
        req.user,
      ),
    });
  }),
);
router.put(
  "/:id",
  can("content.manage"),
  validate(z.object({ alt: z.string().trim().max(300) })),
  asyncHandler(async (req, res) => {
    const item = await Media.findByIdAndUpdate(
      assertObjectId(req.params.id),
      req.body,
      { new: true },
    ).lean();
    if (!item) throw httpError(404, "Image not found");
    res.json(item);
  }),
);
router.get(
  "/:id/usage",
  can("content.manage"),
  asyncHandler(async (req, res) => {
    res.json({
      usage: await mediaService.findUsage(assertObjectId(req.params.id)),
    });
  }),
);
router.delete(
  "/:id",
  can("content.manage"),
  asyncHandler(async (req, res) => {
    await mediaService.deleteMedia(assertObjectId(req.params.id));
    res.json({ message: "Image deleted" });
  }),
);

module.exports = router;

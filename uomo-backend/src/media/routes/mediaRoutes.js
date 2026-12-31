const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const mediaService = require("../services/mediaService");
const validate = require("../../middlewares/validate");
const httpError = require("../../utils/httpError");
const { mediaUpload } = require("../../middlewares/upload");
const {
  protect,
  can,
  dashboardUser,
} = require("../../middlewares/authMiddleware");
const { parseListOptions, assertObjectId } = require("../../utils/query");

const { objectId } = require("../../cms/schemas/common");

const router = express.Router();
router.use(protect, dashboardUser);
const edit = can("media.manage");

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
  mediaUpload.array("files", 20),
  asyncHandler(async (req, res) => {
    if (!req.files?.length) throw httpError(400, "Choose at least one file");
    res.status(201).json({
      items: await mediaService.uploadMedia(
        req.files,
        req.body.folder,
        req.user,
      ),
    });
  }),
);
router.get(
  "/folders",
  asyncHandler(async (req, res) => {
    res.json({ items: await mediaService.listFolders(req.user) });
  }),
);
router.put(
  "/move",
  edit,
  validate(
    z.object({
      ids: z.array(objectId).min(1).max(200),
      folder: z.string().trim().min(1, "Name the folder").max(40),
    }),
  ),
  asyncHandler(async (req, res) => {
    const folder = await mediaService.moveMedia(req.body.ids, req.body.folder);
    res.json({ folder });
  }),
);
router.put(
  "/:id",
  edit,
  validate(
    z.object({
      alt: z.string().trim().max(300).optional(),
      filename: z.string().trim().min(1, "Enter a name").max(200).optional(),
      folder: z.string().trim().max(40).optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    res.json(
      await mediaService.updateMedia(assertObjectId(req.params.id), req.body),
    );
  }),
);
router.post(
  "/:id/replace",
  edit,
  mediaUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw httpError(400, "Choose a file");
    res.json(
      await mediaService.replaceMedia(assertObjectId(req.params.id), req.file),
    );
  }),
);
router.get(
  "/:id/usage",
  edit,
  asyncHandler(async (req, res) => {
    res.json({
      usage: await mediaService.findUsage(assertObjectId(req.params.id)),
    });
  }),
);
router.delete(
  "/:id",
  edit,
  asyncHandler(async (req, res) => {
    const media = await mediaService.deleteMedia(assertObjectId(req.params.id));
    res.locals.subject = media.filename;
    res.json({ message: "File deleted" });
  }),
);

module.exports = router;

const express = require("express");
const asyncHandler = require("express-async-handler");
const { z } = require("zod");
const customerService = require("../services/customerService");
const validate = require("../../middlewares/validate");
const { protect, can } = require("../../middlewares/authMiddleware");
const { parseListOptions, assertObjectId } = require("../../utils/query");
const { toCsv, sendCsv } = require("../../utils/csv");

const router = express.Router();
router.use(protect, can("customers.view"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(
      await customerService.listCustomers(
        req.query,
        parseListOptions(req.query),
      ),
    );
  }),
);
router.get(
  "/export",
  asyncHandler(async (req, res) => {
    const { items } = await customerService.listCustomers(req.query, {
      page: 1,
      limit: 100000,
      skip: 0,
      sort: "-spent",
    });
    sendCsv(
      res,
      "customers.csv",
      toCsv(
        items.map((item) => ({ ...item, joined: item.createdAt })),
        ["name", "email", "phone", "orders", "spent", "joined"].map((key) => ({
          key,
        })),
      ),
    );
  }),
);
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    res.json(await customerService.getCustomer(assertObjectId(req.params.id)));
  }),
);
router.put(
  "/:id/note",
  can("customers.manage"),
  validate(z.object({ adminNote: z.string().trim().max(2000) })),
  asyncHandler(async (req, res) => {
    res.json(
      await customerService.saveNote(
        assertObjectId(req.params.id),
        req.body.adminNote,
      ),
    );
  }),
);

module.exports = router;

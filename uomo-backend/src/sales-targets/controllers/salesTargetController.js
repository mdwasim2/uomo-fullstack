const asyncHandler = require("express-async-handler");
const salesTargetService = require("../services/salesTargetService");

const getSalesTargetsSummary = asyncHandler(async (req, res) => {
  const summary = await salesTargetService.getSalesTargetSummary();
  res.json(summary);
});

const updateCurrentSalesTarget = asyncHandler(async (req, res) => {
  const { periodType } = req.params;
  const { targetAmount } = req.body;

  if (!["weekly", "monthly"].includes(periodType)) {
    res.status(400);
    throw new Error("Invalid period type");
  }

  const normalizedTargetAmount = Number(targetAmount);

  if (!Number.isFinite(normalizedTargetAmount) || normalizedTargetAmount < 0) {
    res.status(400);
    throw new Error("targetAmount must be a number greater than or equal to 0");
  }

  await salesTargetService.upsertCurrentSalesTarget(
    periodType,
    normalizedTargetAmount,
    req.user.id,
  );

  const summary = await salesTargetService.getSalesTargetSummary();
  res.json({
    message: `${periodType[0].toUpperCase()}${periodType.slice(1)} target updated successfully`,
    summary,
  });
});

module.exports = {
  getSalesTargetsSummary,
  updateCurrentSalesTarget,
};

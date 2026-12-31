const Order = require("../../models/orderModel");
const SalesTarget = require("../../models/salesTargetModel");

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getPeriodBounds = (periodType, referenceDate = new Date()) => {
  const reference = new Date(referenceDate);
  reference.setHours(0, 0, 0, 0);

  if (periodType === "monthly") {
    const start = new Date(reference.getFullYear(), reference.getMonth(), 1);
    const end = new Date(reference.getFullYear(), reference.getMonth() + 1, 1);

    return {
      periodKey: `${start.getFullYear()}-${`${start.getMonth() + 1}`.padStart(2, "0")}`,
      periodStart: start,
      periodEnd: end,
    };
  }

  const dayOfWeek = reference.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const start = new Date(reference);
  start.setDate(reference.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 7);

  return {
    periodKey: formatDateKey(start),
    periodStart: start,
    periodEnd: end,
  };
};

const getSalesTotalsForPeriod = async ({ periodStart, periodEnd }) => {
  const [summary] = await Order.aggregate([
    {
      $match: {
        status: { $ne: "cancelled" },
        createdAt: {
          $gte: periodStart,
          $lt: periodEnd,
        },
      },
    },
    {
      $group: {
        _id: null,
        actualAmount: {
          $sum: {
            $subtract: ["$total", { $ifNull: ["$refundedAmount", 0] }],
          },
        },
        orderCount: { $sum: 1 },
      },
    },
  ]);

  return {
    actualAmount: Number(summary?.actualAmount || 0),
    orderCount: Number(summary?.orderCount || 0),
  };
};

const buildTargetSummary = async (periodType) => {
  const { periodKey, periodStart, periodEnd } = getPeriodBounds(periodType);

  const [target, salesTotals] = await Promise.all([
    SalesTarget.findOne({ periodType, periodKey })
      .populate("setBy", "name email")
      .lean(),
    getSalesTotalsForPeriod({ periodStart, periodEnd }),
  ]);

  const targetAmount = Number(target?.targetAmount || 0);
  const achievementPercent =
    targetAmount > 0
      ? Number(((salesTotals.actualAmount / targetAmount) * 100).toFixed(2))
      : 0;

  return {
    periodType,
    periodStart,
    periodEnd: new Date(periodEnd.getTime() - 1),
    targetAmount,
    actualAmount: salesTotals.actualAmount,
    orderCount: salesTotals.orderCount,
    achievementPercent,
    remainingAmount: Math.max(targetAmount - salesTotals.actualAmount, 0),
    isAchieved: targetAmount > 0 && salesTotals.actualAmount >= targetAmount,
    lastUpdated: target?.updatedAt || null,
    setBy: target?.setBy || null,
  };
};

const getSalesTargetSummary = async () => {
  const [weekly, monthly] = await Promise.all([
    buildTargetSummary("weekly"),
    buildTargetSummary("monthly"),
  ]);

  return { weekly, monthly };
};

const upsertCurrentSalesTarget = async (periodType, targetAmount, userId) => {
  const { periodKey, periodStart, periodEnd } = getPeriodBounds(periodType);

  return SalesTarget.findOneAndUpdate(
    { periodType, periodKey },
    {
      periodStart,
      periodEnd,
      targetAmount,
      setBy: userId,
    },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  )
    .populate("setBy", "name email")
    .lean();
};

module.exports = {
  getSalesTargetSummary,
  upsertCurrentSalesTarget,
};

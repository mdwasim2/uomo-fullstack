const httpError = require("../../utils/httpError");
const DeliveryCharge = require("../../models/deliveryChargeModel");

const INSIDE_DHAKA_CHARGE = Number(process.env.INSIDE_DHAKA_CHARGE || 60);
const OUTSIDE_DHAKA_CHARGE = Number(process.env.OUTSIDE_DHAKA_CHARGE || 120);

const normalizeText = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const isInsideDhaka = ({ city, district, area } = {}) => {
  const cityText = normalizeText(city);
  const districtText = normalizeText(district);
  const areaText = normalizeText(area);

  return (
    cityText.includes("dhaka") ||
    districtText.includes("dhaka") ||
    areaText.includes("dhaka")
  );
};

const getOrCreateSettings = async () => {
  let settings = await DeliveryCharge.findOne().sort({ createdAt: 1 }).lean();

  if (!settings) {
    const created = await DeliveryCharge.create({
      insideDhakaAmount: INSIDE_DHAKA_CHARGE,
      outsideDhakaAmount: OUTSIDE_DHAKA_CHARGE,
      insideDhakaLabel: "Inside Dhaka",
      outsideDhakaLabel: "Outside Dhaka",
      currency: "BDT",
    });
    settings = created.toObject();
  }

  return settings;
};

const getDeliveryCharge = async ({ city, district, area, subtotal } = {}) => {
  const insideDhaka = isInsideDhaka({ city, district, area });
  const settings = await getOrCreateSettings();

  const threshold = Number(settings?.freeShippingThreshold || 0);
  const isFree = threshold > 0 && Number(subtotal) >= threshold;
  // ?? rather than ||: a charge of 0 set in the dashboard means free delivery
  const charge = insideDhaka
    ? Number(settings?.insideDhakaAmount ?? INSIDE_DHAKA_CHARGE)
    : Number(settings?.outsideDhakaAmount ?? OUTSIDE_DHAKA_CHARGE);

  return {
    amount: isFree ? 0 : charge,
    isFree,
    freeShippingThreshold: threshold,
    zone: insideDhaka ? "inside_dhaka" : "outside_dhaka",
    label: insideDhaka
      ? settings?.insideDhakaLabel || "Inside Dhaka"
      : settings?.outsideDhakaLabel || "Outside Dhaka",
    currency: settings?.currency || "BDT",
  };
};

const getDeliveryChargeSettings = async () => {
  const settings = await getOrCreateSettings();

  return {
    insideDhakaAmount: Number(settings?.insideDhakaAmount || 0),
    outsideDhakaAmount: Number(settings?.outsideDhakaAmount || 0),
    freeShippingThreshold: Number(settings?.freeShippingThreshold || 0),
    insideDhakaLabel: settings?.insideDhakaLabel || "Inside Dhaka",
    outsideDhakaLabel: settings?.outsideDhakaLabel || "Outside Dhaka",
    currency: settings?.currency || "BDT",
    updatedAt: settings?.updatedAt || null,
  };
};

const updateDeliveryChargeSettings = async (
  {
    insideDhakaAmount,
    outsideDhakaAmount,
    insideDhakaLabel,
    outsideDhakaLabel,
    freeShippingThreshold,
    currency,
  } = {},
  userId,
) => {
  const settings = await getOrCreateSettings();

  const nextInside =
    insideDhakaAmount === undefined
      ? Number(settings.insideDhakaAmount)
      : Number(insideDhakaAmount);
  const nextOutside =
    outsideDhakaAmount === undefined
      ? Number(settings.outsideDhakaAmount)
      : Number(outsideDhakaAmount);

  if (!Number.isFinite(nextInside) || nextInside < 0) {
    throw httpError(400, "Delivery charges must be 0 or more");
  }

  if (!Number.isFinite(nextOutside) || nextOutside < 0) {
    throw httpError(400, "Delivery charges must be 0 or more");
  }

  const nextThreshold = Number(
    freeShippingThreshold ?? settings.freeShippingThreshold ?? 0,
  );
  if (!Number.isFinite(nextThreshold) || nextThreshold < 0) {
    throw httpError(400, "The free delivery amount must be 0 or more");
  }

  const nextCurrency = String(currency || settings.currency || "BDT")
    .trim()
    .toUpperCase();

  const updated = await DeliveryCharge.findByIdAndUpdate(
    settings._id,
    {
      insideDhakaAmount: nextInside,
      outsideDhakaAmount: nextOutside,
      freeShippingThreshold: nextThreshold,
      insideDhakaLabel:
        String(insideDhakaLabel || "").trim() ||
        settings.insideDhakaLabel ||
        "Inside Dhaka",
      outsideDhakaLabel:
        String(outsideDhakaLabel || "").trim() ||
        settings.outsideDhakaLabel ||
        "Outside Dhaka",
      currency: nextCurrency || "BDT",
      updatedBy: userId || settings.updatedBy,
    },
    { returnDocument: "after", runValidators: true },
  ).lean();

  return {
    insideDhakaAmount: Number(updated?.insideDhakaAmount || 0),
    outsideDhakaAmount: Number(updated?.outsideDhakaAmount || 0),
    freeShippingThreshold: Number(updated?.freeShippingThreshold || 0),
    insideDhakaLabel: updated?.insideDhakaLabel || "Inside Dhaka",
    outsideDhakaLabel: updated?.outsideDhakaLabel || "Outside Dhaka",
    currency: updated?.currency || "BDT",
    updatedAt: updated?.updatedAt || null,
  };
};

module.exports = {
  getDeliveryCharge,
  getDeliveryChargeSettings,
  updateDeliveryChargeSettings,
};

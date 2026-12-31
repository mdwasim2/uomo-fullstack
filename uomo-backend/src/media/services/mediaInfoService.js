const Media = require("../../models/mediaModel");
const { cleanHtml } = require("../../utils/html");

const URLS = /https?:\/\/[^\s"'<>\\)]+/g;

/** What the library knows about every image mentioned anywhere in `value`. */
const findMedia = async (value) => {
  const urls = [...new Set((JSON.stringify(value) || "").match(URLS))];
  if (!urls.length) return new Map();
  const items = await Media.find({ url: { $in: urls } })
    .select("url alt width height")
    .lean();
  return new Map(items.map((item) => [item.url, item]));
};

/** Descriptions of the images in `value`, by address. */
const altTexts = (media, value) => {
  const text = JSON.stringify(value) || "";
  return Object.fromEntries(
    [...media.values()]
      .filter((item) => item.alt && text.includes(item.url))
      .map((item) => [item.url, item.alt]),
  );
};

/** Clean HTML, with descriptions and sizes of library images filled in. */
const prepareHtml = async (html) => cleanHtml(html, await findMedia(html));

module.exports = { findMedia, altTexts, prepareHtml };

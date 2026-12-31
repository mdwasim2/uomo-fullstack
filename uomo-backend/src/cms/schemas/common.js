const { z } = require("zod");

const text = (max = 200) => z.string().trim().max(max).default("");
const flag = (value) => z.boolean().default(value);

/** A path on the site, an anchor, or an http(s)/mailto/tel link. */
const link = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => !value || /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i.test(value),
    "Links start with / for a page on this site, or https://",
  )
  .default("");

const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => !value || /^(https?:\/\/|\/(?!\/))/i.test(value),
    "Choose an image from the library",
  )
  .default("");

const objectId = z.string().regex(/^[0-9a-f]{24}$/i, "Invalid id");

/** An object whose missing keys are filled with their defaults. */
const group = (shape) => z.object(shape).prefault({});

module.exports = { z, text, flag, link, imageUrl, objectId, group };

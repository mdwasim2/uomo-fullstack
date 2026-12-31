const sharp = require("sharp");
const httpError = require("./httpError");
const { detectImageType } = require("../middlewares/upload");

const MAX_SIDE = 2560;
const RASTER = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/**
 * Make an uploaded picture fit for the web: upright, no larger than any screen
 * needs, and without the location and camera details phones store in it.
 *
 * Cloudinary converts to WebP and AVIF for each visitor, so it gets the
 * original format. Pictures stored on disk become WebP here.
 */
const prepareImage = async (buffer, { toWebp = false } = {}) => {
  const mimeType = detectImageType(buffer);
  if (!RASTER.includes(mimeType)) {
    const size =
      mimeType === "image/gif"
        ? await sharp(buffer)
            .metadata()
            .catch(() => ({}))
        : {};
    return { buffer, mimeType, width: size.width, height: size.height };
  }

  try {
    const image = sharp(buffer, { limitInputPixels: 100_000_000 });
    const meta = await image.metadata();
    const isAnimated = meta.pages > 1;
    const isLarge = Math.max(meta.width, meta.height) > MAX_SIDE;
    const changes =
      !isAnimated && (toWebp || isLarge || meta.exif || meta.orientation > 1);
    if (!changes) {
      return { buffer, mimeType, width: meta.width, height: meta.height };
    }

    const output = image.rotate().resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    });
    if (toWebp) output.webp({ quality: 84 });
    else if (mimeType === "image/jpeg") output.jpeg({ quality: 90 });
    const { data, info } = await output.toBuffer({ resolveWithObject: true });
    return {
      buffer: data,
      mimeType: toWebp ? "image/webp" : mimeType,
      width: info.width,
      height: info.height,
    };
  } catch (_error) {
    throw httpError(400, "That picture is damaged or too large to open");
  }
};

module.exports = { prepareImage };

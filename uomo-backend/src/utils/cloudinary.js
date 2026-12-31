const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const cloudinary = require("cloudinary").v2;
const Media = require("../models/mediaModel");
const httpError = require("./httpError");
const { prepareImage } = require("./images");
const { detectFileType } = require("../middlewares/upload");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const UPLOAD_DIR = path.resolve(__dirname, "../../uploads");

/**
 * Local disk storage, for development without Cloudinary. It is never chosen
 * silently in production, where a container's disk may not survive a deploy.
 */
const usesLocalStorage = () =>
  process.env.UPLOAD_DRIVER === "local" ||
  (!process.env.CLOUDINARY_CLOUD_NAME && process.env.NODE_ENV !== "production");

const localBaseUrl = () =>
  (
    process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 5000}`
  ).replace(/\/$/, "");

const localPathFor = (url) => {
  const match = String(url).match(/\/uploads\/([\w-]+)\/([\w-]+\.\w+)$/);
  return match ? path.join(UPLOAD_DIR, match[1], match[2]) : null;
};

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/x-icon": "ico",
  "application/pdf": "pdf",
};

const saveLocally = async (buffer, folder) => {
  const type = detectFileType(buffer) || "image/bin";
  const extension = EXTENSIONS[type] || type.split("/")[1];
  const safeFolder = String(folder).replace(/[^\w-]/g, "") || "uploads";
  const name = `${crypto.randomUUID()}.${extension}`;
  await fs.mkdir(path.join(UPLOAD_DIR, safeFolder), { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, safeFolder, name), buffer);
  return `${localBaseUrl()}/uploads/${safeFolder}/${name}`;
};

const isCloudinaryUrl = (url) =>
  typeof url === "string" && url.includes("res.cloudinary.com");

const extractPublicId = (url) => {
  if (!isCloudinaryUrl(url)) return null;
  const withoutQuery = url.split("?")[0];
  const match = withoutQuery.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? decodeURIComponent(match[1]) : null;
};

const isRawUrl = (url) => /\/raw\/upload\//.test(url);

const sendToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(options, (error, result) =>
        error ? reject(error) : resolve(result.secure_url),
      )
      .end(buffer);
  });

/** Store a picture and describe what was stored. */
const storeImage = async (original, folder = "uomo") => {
  if (!Buffer.isBuffer(original)) {
    throw new Error("Invalid buffer for image upload");
  }
  const isLocal = usesLocalStorage();
  const { buffer, ...details } = await prepareImage(original, {
    toWebp: isLocal,
  });
  const url = isLocal
    ? await saveLocally(buffer, folder)
    : await sendToCloudinary(buffer, {
        folder,
        overwrite: true,
        resource_type: "image",
        unique_filename: true,
      });
  return { url, ...details, size: buffer.length, kind: "image" };
};

/** Store a file that is not a picture, such as a PDF, unchanged. */
const storeFile = async (buffer, folder = "uomo") => {
  const url = usesLocalStorage()
    ? await saveLocally(buffer, folder)
    : await sendToCloudinary(buffer, {
        folder,
        resource_type: "raw",
        // Raw files keep their extension in the id, which sets their type
        public_id: `${crypto.randomUUID()}.pdf`,
      });
  return {
    url,
    mimeType: "application/pdf",
    size: buffer.length,
    kind: "file",
  };
};

const uploadBuffer = async (buffer, folder) =>
  (await storeImage(buffer, folder)).url;

const uploadImage = async (image, folder = "uomo") => {
  if (Buffer.isBuffer(image)) {
    return uploadBuffer(image, folder);
  }

  if (image && typeof image === "object" && image.buffer) {
    return uploadBuffer(image.buffer, folder);
  }

  if (!image || typeof image !== "string") {
    throw new Error("Invalid image type for Cloudinary upload");
  }

  if (isCloudinaryUrl(image)) {
    return image;
  }

  if (!/^https?:\/\//.test(image)) {
    throw httpError(400, "Images must be uploaded files or https links");
  }

  // Images already in the library, and any link when there is no Cloudinary
  if (usesLocalStorage() || (await Media.exists({ url: image }))) return image;

  const uploadData = {
    folder,
    overwrite: true,
    resource_type: "image",
    unique_filename: true,
  };

  const result = await cloudinary.uploader.upload(image, uploadData);
  return result.secure_url;
};

/** Remove the stored file, whether or not the media library lists it. */
const destroyImage = async (imageUrl) => {
  const localPath = localPathFor(imageUrl);
  if (localPath) {
    await fs.rm(localPath, { force: true });
    return true;
  }

  const isRaw = isRawUrl(imageUrl);
  const publicId = isRaw
    ? decodeURIComponent(imageUrl.replace(/^.*\/upload\/(?:v\d+\/)?/, ""))
    : extractPublicId(imageUrl);
  if (!publicId) return false;

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: isRaw ? "raw" : "image",
  });

  return result.result === "ok" || result.result === "not found";
};

/**
 * Called when a record stops using an image. Files in the media library are
 * kept, because other records may use them; delete those from the library.
 */
const deleteImageByUrl = async (imageUrl) => {
  if (!imageUrl || (await Media.exists({ url: imageUrl }))) return false;
  try {
    return await destroyImage(imageUrl);
  } catch (error) {
    // An orphaned file must not block saving the record
    console.error("Image cleanup failed:", error.message);
    return false;
  }
};

module.exports = {
  UPLOAD_DIR,
  destroyImage,
  storeImage,
  storeFile,
  uploadImage,
  deleteImageByUrl,
  isCloudinaryUrl,
  extractPublicId,
};

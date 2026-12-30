const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const isCloudinaryUrl = (url) =>
  typeof url === "string" && url.includes("res.cloudinary.com");

const extractPublicId = (url) => {
  if (!isCloudinaryUrl(url)) return null;
  const withoutQuery = url.split("?")[0];
  const match = withoutQuery.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? decodeURIComponent(match[1]) : null;
};

const uploadBuffer = async (buffer, folder = "uomo") => {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error("Invalid buffer for Cloudinary upload");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        overwrite: true,
        resource_type: "image",
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      },
    );

    stream.end(buffer);
  });
};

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

  const uploadData = {
    folder,
    overwrite: true,
    resource_type: "image",
    unique_filename: true,
  };

  const result = await cloudinary.uploader.upload(image, uploadData);
  return result.secure_url;
};

const deleteImageByUrl = async (imageUrl) => {
  const publicId = extractPublicId(imageUrl);
  if (!publicId) return false;

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });

  return result.result === "ok" || result.result === "not found";
};

module.exports = {
  uploadImage,
  deleteImageByUrl,
  isCloudinaryUrl,
  extractPublicId,
};

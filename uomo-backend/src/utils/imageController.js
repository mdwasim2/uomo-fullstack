const asyncHandler = require("express-async-handler");
const { uploadImage, deleteImageByUrl } = require("./cloudinary");

const upload = asyncHandler(async (req, res) => {
  const { folder } = req.body;
  const file = req.file;

  let imageInput = null;

  if (file && file.buffer) {
    imageInput = file;
  } else if (req.body.image) {
    imageInput = req.body.image;
  }

  if (!imageInput) {
    res.status(400);
    throw new Error("Image is required");
  }

  const secureUrl = await uploadImage(imageInput, folder || "uploads");
  res.status(201).json({ url: secureUrl });
});

const deleteImage = asyncHandler(async (req, res) => {
  const { imageUrl } = req.body;

  if (!imageUrl) {
    res.status(400);
    throw new Error("imageUrl is required");
  }

  const deleted = await deleteImageByUrl(imageUrl);
  if (!deleted) {
    res.status(404);
    throw new Error("Unable to delete image from Cloudinary");
  }

  res.json({ message: "Image deleted", deleted });
});

module.exports = {
  upload,
  deleteImage,
};

const multer = require("multer");
const httpError = require("../utils/httpError");

const SIGNATURES = [
  { type: "image/jpeg", test: (b) => b[0] === 0xff && b[1] === 0xd8 },
  { type: "image/png", test: (b) => b.slice(1, 4).toString() === "PNG" },
  { type: "image/gif", test: (b) => b.slice(0, 3).toString() === "GIF" },
  {
    type: "image/webp",
    test: (b) =>
      b.slice(0, 4).toString() === "RIFF" &&
      b.slice(8, 12).toString() === "WEBP",
  },
  {
    type: "image/avif",
    test: (b) => /^ftyp(avif|avis|mif1)/.test(b.slice(4, 12).toString()),
  },
  { type: "image/x-icon", test: (b) => b.readUInt32LE(0) === 0x00010000 },
];

/** The real type from the file's first bytes; the browser's claim is ignored. */
const detectImageType = (buffer) =>
  buffer.length > 12
    ? SIGNATURES.find((item) => item.test(buffer))?.type || null
    : null;

/** The type of a file the media library accepts. */
const detectFileType = (buffer) =>
  buffer.slice(0, 5).toString() === "%PDF-"
    ? "application/pdf"
    : detectImageType(buffer);

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 20, fieldSize: 2 * 1024 * 1024 },
});

const check = (detect, accepted) => (req, _res, next) => {
  const files = req.file ? [req.file] : req.files || [];
  const bad = files.find((file) => !detect(file.buffer));
  next(
    bad
      ? httpError(400, `${bad.originalname} is not a ${accepted}`)
      : undefined,
  );
};
const checkImages = check(
  detectImageType,
  "JPG, PNG, WebP, AVIF, GIF or ICO image",
);
const checkMedia = check(
  detectFileType,
  "JPG, PNG, WebP, AVIF, GIF or ICO image, or a PDF",
);

const imageUpload = {
  single: (field) => [uploader.single(field), checkImages],
  array: (field, max) => [uploader.array(field, max), checkImages],
};

const mediaUpload = {
  single: (field) => [uploader.single(field), checkMedia],
  array: (field, max) => [uploader.array(field, max), checkMedia],
};

const csvUpload = uploader.single("file");

module.exports = {
  imageUpload,
  mediaUpload,
  csvUpload,
  detectImageType,
  detectFileType,
};

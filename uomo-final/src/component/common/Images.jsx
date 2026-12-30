import Image from "next/image";

const CLOUDINARY_UPLOAD = "res.cloudinary.com/";
const CLOUDINARY_WIDTHS = [320, 480, 640, 828, 1080, 1440, 1920];

// Insert an on-the-fly transformation into a Cloudinary delivery URL so the
// CDN serves a right-sized, modern-format (WebP/AVIF) image instead of the
// full-resolution original.
const cloudinaryUrl = (src, width) => {
  const marker = "/upload/";
  const idx = src.indexOf(marker);
  if (idx === -1) return src;
  const rest = src.slice(idx + marker.length);
  // Leave URLs that already carry a transformation untouched.
  if (!/^v\d+\//.test(rest) && rest.split("/")[0].includes("_")) return src;
  return `${src.slice(0, idx + marker.length)}f_auto,q_auto,c_limit,w_${width}/${rest}`;
};

const Images = ({
  imgSrc,
  className = "",
  imgAlt = "",
  loading = "lazy",
  decoding = "async",
  priority = false,
  sizes = "",
  width,
  height,
}) => {
  const alt = typeof imgAlt === "string" ? imgAlt : "";
  const isEager = priority || loading === "eager";

  // Statically imported assets: let Next.js resize + convert to WebP/AVIF and
  // emit intrinsic width/height (prevents layout shift).
  if (imgSrc && typeof imgSrc === "object" && imgSrc.src) {
    return (
      <Image
        src={imgSrc}
        alt={alt}
        className={className}
        loading={isEager ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        sizes={sizes || undefined}
        width={width}
        height={height}
      />
    );
  }

  const resolvedSrc = typeof imgSrc === "string" ? imgSrc : "";

  if (!resolvedSrc) {
    return null;
  }

  const isCloudinary = resolvedSrc.includes(CLOUDINARY_UPLOAD);

  return (
    <img
      src={isCloudinary ? cloudinaryUrl(resolvedSrc, 1080) : resolvedSrc}
      srcSet={
        isCloudinary
          ? CLOUDINARY_WIDTHS.map(
              (w) => `${cloudinaryUrl(resolvedSrc, w)} ${w}w`,
            ).join(", ")
          : undefined
      }
      sizes={isCloudinary ? sizes || "100vw" : sizes || undefined}
      alt={alt}
      className={className}
      loading={isEager ? "eager" : loading}
      decoding={decoding}
      fetchPriority={priority ? "high" : undefined}
      width={width}
      height={height}
    />
  );
};

export default Images;

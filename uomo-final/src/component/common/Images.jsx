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

// Images the API serves from its own disk go through Next's resizer. The widths
// have to be ones it accepts.
const API_UPLOADS = `${(
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "")}/uploads/`;
const NEXT_WIDTHS = [128, 256, 384, 640, 828, 1080, 1920];
const nextUrl = (src, width) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;

/** How to ask for a width, for images that come in several. */
const resizer = (src) => {
  if (src.includes(CLOUDINARY_UPLOAD))
    return [cloudinaryUrl, CLOUDINARY_WIDTHS];
  // SVGs are sharp at any size, and the resizer refuses them
  if (src.startsWith(API_UPLOADS) && !/\.(svg|gif)$/i.test(src)) {
    return [nextUrl, NEXT_WIDTHS];
  }
  return [];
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

  const [resize, widths] = resizer(resolvedSrc);

  return (
    <img
      src={resize ? resize(resolvedSrc, 1080) : resolvedSrc}
      srcSet={
        resize
          ? widths.map((w) => `${resize(resolvedSrc, w)} ${w}w`).join(", ")
          : undefined
      }
      sizes={sizes || (resize && "100vw") || undefined}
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

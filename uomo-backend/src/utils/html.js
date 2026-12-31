const sanitizeHtml = require("sanitize-html");

/** Clean rich text from the admin editor before it is stored. */
const cleanHtml = (value) =>
  sanitizeHtml(String(value || ""), {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "figure",
      "figcaption",
      "iframe",
      "u",
      "s",
      "del",
      "ins",
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["style", "class", "id", "align", "dir"],
      a: ["href", "name", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      iframe: ["src", "width", "height", "allowfullscreen", "title"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^(left|right|center|justify)$/],
        color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
        "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
        "font-size": [/^[\d.]+(px|em|rem|%|pt)$/],
        "font-weight": [/^(bold|normal|\d{3})$/],
        "font-style": [/^italic$/],
        "text-decoration": [/^[a-z- ]+$/],
        width: [/^[\d.]+(px|%|em|rem)$/],
        height: [/^[\d.]+(px|%|em|rem)$/, /^auto$/],
        "max-width": [/^[\d.]+(px|%|em|rem)$/],
        float: [/^(left|right|none)$/],
        margin: [/^[\d.\spxauto%em-]+$/],
        "margin-left": [/^[\d.]+(px|%|em|rem)$/, /^auto$/],
        "margin-right": [/^[\d.]+(px|%|em|rem)$/, /^auto$/],
        padding: [/^[\d.\spx%em]+$/],
        border: [/^[\w\s#().,]+$/],
        "border-collapse": [/^collapse$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedIframeHostnames: [
      "www.youtube.com",
      "www.youtube-nocookie.com",
      "player.vimeo.com",
      "www.google.com",
      "maps.google.com",
    ],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs:
          attribs.target === "_blank"
            ? { ...attribs, rel: "noopener noreferrer" }
            : attribs,
      }),
    },
  });

/** Plain text for excerpts and meta descriptions. */
const stripHtml = (value) =>
  sanitizeHtml(String(value || ""), { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();

module.exports = { cleanHtml, stripHtml };

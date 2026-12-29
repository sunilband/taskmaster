import "server-only";
import sanitizeHtml from "sanitize-html";

const color = [/^(#[\da-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i];

/** Cleans a stored Quill description (1.x or 2.x markup) for rendering. */
export const cleanHtml = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      li: ["data-list"],
      ul: ["data-checked"],
      "*": ["style"],
    },
    allowedClasses: { "*": ["ql-*"] },
    allowedStyles: { "*": { color, "background-color": color } },
    allowedSchemesByTag: { img: ["https", "http", "data"] },
    transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }) },
  });

/** One line of text for the table preview. */
export const plainText = (html: string) =>
  sanitizeHtml(html.replace(/<(\/(p|li|h\d|pre|blockquote)|br)\b/gi, " $&"), { allowedTags: [], allowedAttributes: {} })
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

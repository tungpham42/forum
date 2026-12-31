import "server-only";
import sanitizeHtml from "sanitize-html";
import { documentKind } from "./documents";
import { censor } from "./settings";

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const encode = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Files must be uploads in our own Cloudinary account. `new URL` resolves any "../" first.
function isUpload(tag: string, src = "") {
  const kind = tag === "img" ? "image" : tag === "video" ? "video" : "raw";
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/${kind}/upload/`;
  if (!URL.canParse(src)) return false;
  const url = new URL(src);
  return url.href.startsWith(prefix) && (kind !== "raw" || !!documentKind(url.pathname));
}

/* Turns editor HTML into what gets stored: `bodyHtml` for the post itself and a
   plain-text `body` for excerpts, reports and meta descriptions.
   Only the tags and attributes listed here survive. */
export function cleanRichText(input: string, bannedWords: string[]) {
  const html = sanitizeHtml(input, {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "code", "pre", "h2", "h3", "ul", "ol", "li", "blockquote", "hr", "a", "img", "video"],
    allowedAttributes: {
      a: ["data-doc", "href", "target", "rel"], ol: ["start"], img: ["src", "alt", "style"], video: ["src", "controls", "preload", "playsinline", "style"],
      p: ["style"], h2: ["style"], h3: ["style"],
    },
    // alignment is the only style that survives
    allowedStyles: { "*": { "text-align": [/^(left|center|right)$/] } },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      // data-doc goes first, where the attachment patterns below look for it
      a: (tagName, attribs) => ({ tagName, attribs: { ...("data-doc" in attribs && { "data-doc": "" }), href: attribs.href, target: "_blank", rel: "nofollow ugc noopener noreferrer" } }),
      // attributes are set here so members can't write their own (textFilter doesn't see them)
      img: (tagName, { src, style = "" }) => ({ tagName, attribs: { src, alt: "Ảnh trong bài viết", style } }),
      video: (tagName, { src, style = "" }) => ({ tagName, attribs: { src, controls: "", preload: "metadata", playsinline: "", style } }),
    },
    exclusiveFilter: ({ tag, attribs }) =>
      tag === "a" ? "data-doc" in attribs && !isUpload(tag, attribs.href) : (tag === "img" || tag === "video") && !isUpload(tag, attribs.src),
    textFilter: (t) => encode(censor(decode(t), bannedWords)),
  }).replace(/(<p( style="[^"]*")?><\/p>)+$/, ""); // the editor leaves an empty line after lists and quotes
  const text = decode(
    html
      .replace(/<a data-doc[^>]*>[\s\S]*?<\/a>/g, "$&\n") // each attachment's name on its own line
      .replace(/<br \/>|<hr \/>|<\/(p|h2|h3|li|pre|blockquote)>/g, "\n")
      .replace(/<[^>]*>/g, ""),
  ).replace(/\n{3,}/g, "\n\n").trim();
  // A banned word split by formatting (ba<em>d</em>) gets past textFilter: drop the formatting then.
  const censored = censor(text, bannedWords);
  const media = html.match(/<img [^>]*>|<video [^>]*><\/video>|<a data-doc[^>]*>[\s\S]*?<\/a>/g) ?? [];
  const bodyHtml = censored === text ? html : media.length ? `<p>${encode(censored)}</p>${media.join("")}` : "";
  // the picture for thread lists: the first picture, or a video's first frame
  const first = media.find((m) => !m.startsWith("<a"));
  const src = decode(first?.match(/src="([^"]*)"/)?.[1] ?? "");
  const thumbUrl = first?.startsWith("<video")
    ? src.replace("/video/upload/", "/video/upload/so_0/").replace("vc_h264/", "").replace(/\.\w+$/, ".jpg")
    : src;
  return { body: censored, bodyHtml, mediaCount: media.length, thumbUrl };
}

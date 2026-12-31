import "server-only";
import sanitizeHtml from "sanitize-html";
import { censor } from "./settings";

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const encode = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Media must be an upload in our own Cloudinary account. `new URL` resolves any "../" first.
function isUpload(tag: string, src = "") {
  const kind = tag === "img" ? "image" : "video";
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/${kind}/upload/`;
  return URL.canParse(src) && new URL(src).href.startsWith(prefix);
}

/* Turns editor HTML into what gets stored: `bodyHtml` for the post itself and a
   plain-text `body` for excerpts, reports and meta descriptions.
   Only the tags and attributes listed here survive. */
export function cleanRichText(input: string, bannedWords: string[]) {
  const html = sanitizeHtml(input, {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "code", "pre", "h2", "h3", "ul", "ol", "li", "blockquote", "hr", "a", "img", "video"],
    allowedAttributes: {
      a: ["href", "target", "rel"], ol: ["start"], img: ["src", "alt", "style"], video: ["src", "controls", "preload", "playsinline", "style"],
      p: ["style"], h2: ["style"], h3: ["style"],
    },
    // alignment is the only style that survives
    allowedStyles: { "*": { "text-align": [/^(left|center|right)$/] } },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "nofollow ugc noopener noreferrer" }),
      // attributes are set here so members can't write their own (textFilter doesn't see them)
      img: (tagName, { src, style = "" }) => ({ tagName, attribs: { src, alt: "Ảnh trong bài viết", style } }),
      video: (tagName, { src, style = "" }) => ({ tagName, attribs: { src, controls: "", preload: "metadata", playsinline: "", style } }),
    },
    exclusiveFilter: ({ tag, attribs }) => (tag === "img" || tag === "video") && !isUpload(tag, attribs.src),
    textFilter: (t) => encode(censor(decode(t), bannedWords)),
  }).replace(/(<p( style="[^"]*")?><\/p>)+$/, ""); // the editor leaves an empty line after lists and quotes
  const text = decode(
    html.replace(/<br \/>|<hr \/>|<\/(p|h2|h3|li|pre|blockquote)>/g, "\n").replace(/<[^>]*>/g, ""),
  ).replace(/\n{3,}/g, "\n\n").trim();
  // A banned word split by formatting (ba<em>d</em>) gets past textFilter: drop the formatting then.
  const censored = censor(text, bannedWords);
  const media = html.match(/<(img [^>]*>|video [^>]*><\/video>)/g) ?? [];
  const bodyHtml = censored === text ? html : media.length ? `<p>${encode(censored)}</p>${media.join("")}` : "";
  // the picture for thread lists: the first upload, or a video's first frame
  const src = decode(media[0]?.match(/src="([^"]*)"/)?.[1] ?? "");
  const thumbUrl = media[0]?.startsWith("<video")
    ? src.replace("/video/upload/", "/video/upload/so_0/").replace("vc_h264/", "").replace(/\.\w+$/, ".jpg")
    : src;
  return { body: censored, bodyHtml, mediaCount: media.length, thumbUrl };
}

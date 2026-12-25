import "server-only";
import sanitizeHtml from "sanitize-html";
import { censor } from "./settings";

const decode = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const encode = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Turns editor HTML into what gets stored: `bodyHtml` for the post itself and a
   plain-text `body` for excerpts, reports and meta descriptions.
   Only the tags and attributes listed here survive. */
export function cleanRichText(input: string, bannedWords: string[]) {
  const html = sanitizeHtml(input, {
    allowedTags: ["p", "br", "strong", "em", "u", "s", "code", "pre", "h2", "h3", "ul", "ol", "li", "blockquote", "hr", "a"],
    allowedAttributes: { a: ["href", "target", "rel"], ol: ["start"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "nofollow ugc noopener noreferrer" }) },
    textFilter: (t) => encode(censor(decode(t), bannedWords)),
  }).replace(/(<p><\/p>)+$/, ""); // the editor leaves an empty line after lists and quotes
  const text = decode(
    html.replace(/<br \/>|<hr \/>|<\/(p|h2|h3|li|pre|blockquote)>/g, "\n").replace(/<[^>]*>/g, ""),
  ).replace(/\n{3,}/g, "\n\n").trim();
  // A banned word split by formatting (ba<em>d</em>) gets past textFilter: drop the formatting then.
  const censored = censor(text, bannedWords);
  return { body: censored, bodyHtml: censored === text ? html : "" };
}

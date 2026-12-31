import { mergeAttributes, Node } from "@tiptap/react";

// only our own uploads: pasted web pages can't bring in pictures the server would strip anyway
const source = (tag: string) => [{ tag: `${tag}[src^="https://res.cloudinary.com/"]` }];

export const Image = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: null } }),
  parseHTML: () => source("img"),
  renderHTML: ({ HTMLAttributes }) => ["img", mergeAttributes(HTMLAttributes, { alt: "Ảnh trong bài viết" })],
});

export const Video = Node.create({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({ src: { default: null } }),
  parseHTML: () => source("video"),
  renderHTML: ({ HTMLAttributes }) => ["video", mergeAttributes(HTMLAttributes, { controls: "", preload: "metadata", playsinline: "" })],
});

// An attachment is a plain link to the file, so it still downloads without JavaScript.
export const Attachment = Node.create({
  name: "attachment",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    src: { default: null, parseHTML: (el) => el.getAttribute("href"), renderHTML: ({ src }) => ({ href: src }) },
    name: { default: "", parseHTML: (el) => el.textContent, renderHTML: () => ({}) },
  }),
  // ahead of the link mark, which would otherwise claim the <a>
  parseHTML: () => [{ tag: 'a[data-doc][href^="https://res.cloudinary.com/"]', priority: 100 }],
  renderHTML: ({ node, HTMLAttributes }) => ["a", mergeAttributes(HTMLAttributes, { "data-doc": "" }), node.attrs.name],
});

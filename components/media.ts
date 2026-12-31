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

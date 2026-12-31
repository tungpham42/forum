// Document attachments: what may be uploaded and shown. Used by the browser and the server.
export const DOCUMENT_EXTENSIONS = ["pdf", "docx", "txt"] as const;
export type DocumentKind = (typeof DOCUMENT_EXTENSIONS)[number];

// the most Cloudinary's free plan stores for a raw file
export const MAX_DOCUMENT_MB = 10;

export const documentKind = (name: string) =>
  DOCUMENT_EXTENSIONS.find((ext) => name.toLowerCase().endsWith(`.${ext}`));

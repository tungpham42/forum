// Browser-side upload straight to Cloudinary, signed by /api/tai-len.
import { documentKind, MAX_DOCUMENT_MB } from "@/lib/documents";

const SIGN_IN_FIRST = "Hãy nhập số căn hộ hợp lệ trước khi tải tệp lên.";

export type Upload = { type: "image" | "video"; url: string } | { type: "document"; url: string; name: string };

async function send(file: File, type: "image" | "video" | "raw"): Promise<string> {
  // documents are signed for their own list of formats
  const sign = await fetch(type === "raw" ? "/api/tai-len?loai=tai-lieu" : "/api/tai-len", { method: "POST" });
  if (sign.status === 401) throw new Error(SIGN_IN_FIRST);
  if (!sign.ok) throw new Error();
  const { params, signature, apiKey, cloudName } = await sign.json();
  const data = new FormData();
  Object.entries({ ...params, signature, api_key: apiKey, file }).forEach(([k, v]) => data.append(k, v as string | Blob));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${type}/upload`, { method: "POST", body: data });
  if (!res.ok) throw new Error();
  return (await res.json()).secure_url;
}

export const uploadImage = (file: File) => send(file, "image");

const isMedia = (file: File) => /^(image|video)\//.test(file.type);

// by name for documents: some systems give a .docx no MIME type
export const isAttachable = (file: File) => isMedia(file) || !!documentKind(file.name);

/* Checks the file, uploads it and returns what to put in a post. Throws a message for the member. */
export async function uploadFile(file: File): Promise<Upload> {
  if (!isAttachable(file)) throw new Error("Hãy chọn ảnh, video hoặc tài liệu PDF, DOCX, TXT.");
  const type = documentKind(file.name) ? "document" : file.type.startsWith("video/") ? "video" : "image";
  const kind = { document: "tài liệu", video: "video", image: "ảnh" }[type];
  // 40 MB is also the most Cloudinary will convert on the fly
  const max = { document: MAX_DOCUMENT_MB, video: 40, image: 5 }[type];
  if (file.size > max * 1_000_000) throw new Error(`Hãy chọn ${kind} dưới ${max} MB.`);
  let url: string;
  try {
    url = await send(file, type === "document" ? "raw" : type);
  } catch (e) {
    const { message } = e as Error;
    throw new Error(message === SIGN_IN_FIRST ? message : `Không tải được ${kind} lên. Vui lòng thử lại.`);
  }
  if (type === "document") return { type, url, name: file.name };
  // phones record .mov, which not every browser plays, so ask Cloudinary for H.264 MP4
  if (/\.mov$/i.test(url)) url = url.replace("/upload/", "/upload/vc_h264/").replace(/\.mov$/i, ".mp4");
  return { type, url };
}

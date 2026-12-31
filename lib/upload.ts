// Browser-side upload straight to Cloudinary, signed by /api/tai-len.
export type Media = { type: "image" | "video"; url: string };

async function send(file: File, type: Media["type"]): Promise<string> {
  const sign = await fetch("/api/tai-len", { method: "POST" });
  if (!sign.ok) throw new Error();
  const { params, signature, apiKey, cloudName } = await sign.json();
  const data = new FormData();
  Object.entries({ ...params, signature, api_key: apiKey, file }).forEach(([k, v]) => data.append(k, v as string | Blob));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${type}/upload`, { method: "POST", body: data });
  if (!res.ok) throw new Error();
  return (await res.json()).secure_url;
}

export const uploadImage = (file: File) => send(file, "image");

export const isMedia = (file: File) => /^(image|video)\//.test(file.type);

/* Checks the file, uploads it and returns what to put in a post. Throws a message for the member. */
export async function uploadMedia(file: File): Promise<Media> {
  if (!isMedia(file)) throw new Error("Hãy chọn ảnh hoặc video.");
  const type = file.type.startsWith("video/") ? "video" : "image";
  const kind = type === "video" ? "video" : "ảnh";
  // 40 MB is also the most Cloudinary will convert on the fly
  const max = type === "video" ? 40 : 5;
  if (file.size > max * 1_000_000) throw new Error(`Hãy chọn ${kind} dưới ${max} MB.`);
  let url: string;
  try {
    url = await send(file, type);
  } catch {
    throw new Error(`Không tải được ${kind} lên. Vui lòng thử lại.`);
  }
  // phones record .mov, which not every browser plays, so ask Cloudinary for H.264 MP4
  if (/\.mov$/i.test(url)) url = url.replace("/upload/", "/upload/vc_h264/").replace(/\.mov$/i, ".mp4");
  return { type, url };
}

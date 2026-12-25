// Browser-side upload straight to Cloudinary, signed by /api/upload.
export async function uploadImage(file: File): Promise<string> {
  const sign = await fetch("/api/upload", { method: "POST" });
  if (!sign.ok) throw new Error();
  const { params, signature, apiKey, cloudName } = await sign.json();
  const data = new FormData();
  Object.entries({ ...params, signature, api_key: apiKey, file }).forEach(([k, v]) => data.append(k, v as string | Blob));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: data });
  if (!res.ok) throw new Error();
  return (await res.json()).secure_url;
}

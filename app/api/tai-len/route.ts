import { v2 as cloudinary } from "cloudinary";
import { DOCUMENT_EXTENSIONS } from "@/lib/documents";
import { getUser } from "@/lib/session";

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401 });
  const documents = new URL(request.url).searchParams.get("loai") === "tai-lieu";
  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder: `forum/${user.uid}`,
    allowed_formats: documents ? DOCUMENT_EXTENSIONS.join(",") : "jpg,png,webp,gif,mp4,webm,mov",
  };
  return Response.json({
    params,
    signature: cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!),
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
}

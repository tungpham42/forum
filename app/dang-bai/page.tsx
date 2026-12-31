import { redirect } from "next/navigation";
import { createThread } from "@/app/actions";
import PostForm from "@/components/PostForm";
import { getUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function NewThread() {
  if (!(await getUser())) redirect("/dang-nhap");
  const { categories } = await getSettings();
  return (
    <div className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0">
        <h1 className="mb-4 text-3xl font-extrabold sm:text-5xl">Chủ đề mới</h1>
        <PostForm action={createThread} categories={categories} />
      </div>
      <aside className="card p-5 text-sm lg:mt-16">
        <h2 className="mb-2 text-lg font-extrabold">Để dễ được trả lời</h2>
        <ul className="list-disc space-y-2 pl-4">
          <li>Đặt tiêu đề nói rõ bạn cần gì hoặc muốn khoe gì.</li>
          <li>Kể bạn đã thử những cách nào và kết quả ra sao.</li>
          <li>Ảnh chụp màn hình hay tài liệu có thể kéo thả thẳng vào khung viết.</li>
        </ul>
      </aside>
    </div>
  );
}

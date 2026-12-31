import CategoryBoard from "@/components/CategoryBoard";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function Categories() {
  await requireStaff(true);
  const { categories } = await getSettings();
  return (
    <>
      <p className="muted mb-3 text-sm">Chỉ xóa được chuyên mục trống và không còn chuyên mục con. Hãy chuyển các chủ đề đi trước. Đường dẫn URL được tạo từ tên chuyên mục, viết thường và không dấu (“Hỏi đáp” thành /hoi-dap, “Block A” trong “Phàn nàn” thành /phan-nan/block-a). Tên không được chứa “/” và đường dẫn không được trùng nhau. Chuyên mục cấp một còn không được là Tất cả, All, admin, api, login, new hay t, và không được trùng đường dẫn của chủ đề.</p>
      <CategoryBoard categories={categories} />
    </>
  );
}

import { manageCategory } from "@/app/quan-tri/actions";
import Confirm from "@/components/Confirm";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function Categories() {
  await requireStaff(true);
  const { categories } = await getSettings();
  return (
    <>
      <p className="muted mb-3 text-sm">Chỉ xóa được chuyên mục trống. Hãy chuyển các chủ đề đi trước. Đường dẫn URL được tạo từ tên chuyên mục, viết thường và không dấu (“Hỏi đáp” thành /hoi-dap). Tên không được chứa “/”, không được là Tất cả, All, admin, api, login, new hay t, và đường dẫn không được trùng với chuyên mục hoặc chủ đề khác.</p>
      {categories.map((c) => (
        <form key={c} action={manageCategory} className="card mb-2 flex flex-wrap items-center gap-2 p-3">
          <input type="hidden" name="name" value={c} />
          <input name="next" defaultValue={c} maxLength={30} aria-label={`Tên của ${c}`} className="field !w-48" />
          <button className="chip" name="op" value="rename">Đổi tên</button>
          <button className="chip" name="op" value="up">Chuyển lên</button>
          <Confirm value="delete">Xóa</Confirm>
        </form>
      ))}
      <form action={manageCategory} className="mt-4 flex gap-2">
        <input name="next" required maxLength={30} placeholder="Chuyên mục mới" aria-label="Chuyên mục mới" className="field" />
        <button name="op" value="add" className="btn">Thêm</button>
      </form>
    </>
  );
}

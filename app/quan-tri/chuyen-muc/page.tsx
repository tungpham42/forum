import { manageCategory } from "@/app/quan-tri/actions";
import Confirm from "@/components/Confirm";
import { childrenOf, leafOf, topLevel } from "@/lib/categories";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function Categories() {
  await requireStaff(true);
  const { categories } = await getSettings();
  return (
    <>
      <p className="muted mb-3 text-sm">Chỉ xóa được chuyên mục trống và không còn chuyên mục con. Hãy chuyển các chủ đề đi trước. Đường dẫn URL được tạo từ tên chuyên mục, viết thường và không dấu (“Hỏi đáp” thành /hoi-dap, “Block A” trong “Phàn nàn” thành /phan-nan/block-a). Tên không được chứa “/” và đường dẫn không được trùng nhau. Chuyên mục cấp một còn không được là Tất cả, All, admin, api, login, new hay t, và không được trùng đường dẫn của chủ đề.</p>
      {topLevel(categories).map((parent) => (
        <section key={parent} className="card mb-3 p-3">
          <Row category={parent} />
          <div className="ml-3 mt-2 space-y-2 border-l-2 border-(--line) pl-3">
            {childrenOf(categories, parent).map((c) => <Row key={c} category={c} />)}
            <form action={manageCategory} className="flex gap-2">
              <input type="hidden" name="parent" value={parent} />
              <input name="next" required maxLength={30} placeholder="Chuyên mục con mới" aria-label={`Chuyên mục con mới của ${parent}`} className="field !w-48 !py-1" />
              <button name="op" value="add" className="chip">Thêm</button>
            </form>
          </div>
        </section>
      ))}
      <form action={manageCategory} className="mt-4 flex gap-2">
        <input name="next" required maxLength={30} placeholder="Chuyên mục mới" aria-label="Chuyên mục mới" className="field" />
        <button name="op" value="add" className="btn">Thêm</button>
      </form>
    </>
  );
}

function Row({ category }: { category: string }) {
  return (
    <form action={manageCategory} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="name" value={category} />
      <input name="next" defaultValue={leafOf(category)} maxLength={30} aria-label={`Tên của ${leafOf(category)}`} className="field !w-48" />
      <button className="chip" name="op" value="rename">Đổi tên</button>
      <button className="chip" name="op" value="up">Chuyển lên</button>
      <Confirm value="delete">Xóa</Confirm>
    </form>
  );
}

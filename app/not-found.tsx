import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card p-8 text-center">
      <h1 className="mb-2 text-2xl font-bold">Không tìm thấy trang</h1>
      <p>Trang bạn tìm không tồn tại hoặc đã bị xóa. <Link href="/" className="link">Về trang chủ</Link></p>
    </div>
  );
}

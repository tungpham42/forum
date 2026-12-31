import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-lg overflow-hidden text-center">
      <div aria-hidden className="tile-art h-20" />
      <div className="p-8">
      <h1 className="mb-2 text-2xl font-bold">Không tìm thấy trang</h1>
      <p>Trang bạn tìm không tồn tại hoặc đã bị xóa. <Link href="/" className="link">Về trang chủ</Link></p>
      </div>
    </div>
  );
}

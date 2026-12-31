"use client";

export default function Error({ retry }: { retry: () => void }) {
  return (
    <div className="card mx-auto max-w-lg overflow-hidden text-center">
      <div aria-hidden className="tile-art h-20" />
      <div className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Đã xảy ra lỗi</h1>
      <button className="btn" onClick={() => retry()}>Thử lại</button>
      </div>
    </div>
  );
}

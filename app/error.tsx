"use client";

export default function Error({ retry }: { retry: () => void }) {
  return (
    <div className="card p-8 text-center">
      <h1 className="mb-4 text-2xl font-bold">Đã xảy ra lỗi</h1>
      <button className="btn" onClick={() => retry()}>Thử lại</button>
    </div>
  );
}

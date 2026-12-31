import Link from "next/link";

export default function Hero({ title, text }: { title: string; text: string }) {
  return (
    <div className="hero">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      <Link href="/dang-bai">Tạo chủ đề</Link>
    </div>
  );
}

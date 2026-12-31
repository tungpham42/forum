import type { Metadata } from "next";
import Link from "next/link";
import SignOut from "@/components/SignOut";
import { getUser } from "@/lib/session";
import { initial } from "@/lib/look";
import { getSettings } from "@/lib/settings";
import { fontHref, themeProps } from "@/lib/theme";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { title, description, favicon, ogImage } = await getSettings();
  return {
    title: title ? { default: title, template: `%s - ${title}` } : undefined,
    description: description || undefined,
    icons: favicon ? { icon: favicon, apple: favicon } : undefined,
    openGraph: {
      type: "website",
      siteName: title,
      locale: "vi_VN",
      images: ogImage
        ? [{ url: ogImage, width: 1200, height: 630 }]
        : undefined,
    },
    twitter: { card: ogImage ? "summary_large_image" : "summary" },
  };
}

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, { title, notice, theme }] = await Promise.all([
    getUser(),
    getSettings(),
  ]);
  const fonts = fontHref(theme.font);
  return (
    <html lang="vi" {...themeProps(theme)} suppressHydrationWarning>
      <body className="backdrop" suppressHydrationWarning>
        {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
        <header className="sticky top-0 z-10 border-b border-(--line) bg-(--page)/80 backdrop-blur-lg">
          <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-3 px-4 py-3">
            <Link
              href="/"
              className="mr-auto flex min-w-0 items-center gap-2.5 font-(family-name:--font-display) text-xl font-bold tracking-tight"
            >
              <span
                aria-hidden
                className="grid size-9 flex-none place-items-center rounded-[min(var(--radius),50%)] bg-linear-135 from-(--accent) to-(--accent2) text-(--on-accent)"
              >
                {initial(title)}
              </span>
              <span className="truncate">{title}</span>
            </Link>
            <div className="ml-auto flex items-center gap-2">
              {user?.isStaff && (
                <Link href="/quan-tri" className="chip">
                  Quản trị
                </Link>
              )}
              {user ? (
                <>
                  <SignOut />
                  <Link href="/dang-bai" className="btn">
                    Chủ đề mới
                  </Link>
                </>
              ) : (
                <Link href="/dang-nhap" className="btn">
                  Đăng nhập
                </Link>
              )}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-6">
          {notice && (
            <p
              role="status"
              className="card mb-5 whitespace-pre-wrap border-l-6 !border-l-amber-500 p-4"
            >
              {notice}
            </p>
          )}
          {children}
        </main>
      </body>
    </html>
  );
}

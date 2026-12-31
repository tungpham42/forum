import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { LuInfo, LuPlus, LuShieldCheck } from "react-icons/lu";
import { TabBar } from "@/components/NavLinks";
import SignOut from "@/components/SignOut";
import ViewerSettings from "@/components/ViewerSettings";
import { getUser } from "@/lib/session";
import { initial } from "@/lib/look";
import { applyPrefs, parsePrefs, PREFS_COOKIE } from "@/lib/prefs";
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

// lets the bottom tab bar keep clear of a phone's home indicator
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, { title, description, notice, theme }, jar] = await Promise.all([
    getUser(),
    getSettings(),
    cookies(),
  ]);
  const prefs = parsePrefs(jar.get(PREFS_COOKIE)?.value);
  const look = applyPrefs(theme, prefs);
  const fonts = fontHref(look.font);
  return (
    <html lang="vi" {...themeProps(look)} data-size={prefs.size} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="backdrop flex flex-col" suppressHydrationWarning>
        {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
        <a href="#noi-dung" className="btn sr-only focus:not-sr-only focus:!fixed focus:top-2 focus:left-2 focus:z-50">Đến nội dung chính</a>
        <header className="site-header">
          <div className="header-bar">
            <nav aria-label="Chính" className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2.5 sm:px-4">
              <Link
                href="/"
                className="mr-2 flex min-w-0 items-center gap-2.5 font-(family-name:--font-display) text-xl font-extrabold tracking-tight"
              >
                <span aria-hidden className="logo"><span>{initial(title)}</span></span>
                <span className="truncate">{title}</span>
              </Link>
              <div className="hidden items-center md:flex">
                <Link href="/#chuyen-muc" className="nav-link">Chuyên mục</Link>
                <Link href="/#moi-nhat" className="nav-link">Mới nhất</Link>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <ViewerSettings site={theme} initial={prefs} />
                {user?.isStaff && (
                  <Link href="/quan-tri" className="chip !hidden md:!inline-flex">
                    <LuShieldCheck aria-hidden />Quản trị
                  </Link>
                )}
                {user ? (
                  <>
                    <SignOut />
                    <Link href="/dang-bai" className="btn !hidden md:!inline-flex">
                      <LuPlus aria-hidden />Chủ đề mới
                    </Link>
                  </>
                ) : (
                  <Link href="/dang-nhap" className="btn max-sm:!px-3">
                    Đăng nhập
                  </Link>
                )}
              </div>
            </nav>
          </div>
        </header>
        <main id="noi-dung" className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-4 sm:py-7">
          {notice && (
            <p
              role="status"
              className="card mb-5 flex gap-3 border-l-6 !border-l-(--accent2) p-4"
            >
              <LuInfo aria-hidden className="mt-1 flex-none" />
              <span className="min-w-0 whitespace-pre-wrap break-words">{notice}</span>
            </p>
          )}
          {children}
        </main>
        <div className="page-end">
          <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-(--line) px-4 py-6 text-sm">
            <p className="min-w-0 break-words"><b className="font-(family-name:--font-display) text-lg">{title}</b>{description && <span className="muted block max-w-prose">{description}</span>}</p>
            <a href="#noi-dung" className="chip">Lên đầu trang</a>
          </footer>
        </div>
        <TabBar signedIn={!!user} staff={!!user?.isStaff} />
      </body>
    </html>
  );
}

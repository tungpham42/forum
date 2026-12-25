import Link from "next/link";
import SignOut from "@/components/SignOut";
import { getUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import "./globals.css";

export async function generateMetadata() {
  return { title: `${(await getSettings()).title} forum` };
}

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, { title, notice }] = await Promise.all([getUser(), getSettings()]);
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <header className="border-b-4 border-emerald-800">
          <nav className="mx-auto flex max-w-3xl items-center gap-4 p-4">
            <Link
              href="/"
              className="mr-auto text-2xl font-black tracking-tight"
            >
              {title}
            </Link>
            {user?.isStaff && <Link href="/admin">Admin</Link>}
            {user ? (
              <>
                <Link href="/new" className="btn">
                  New thread
                </Link>
                <SignOut />
              </>
            ) : (
              <Link href="/login" className="btn">
                Sign in
              </Link>
            )}
          </nav>
        </header>
        <main className="mx-auto max-w-3xl p-4">
          {notice && <p role="status" className="mb-4 rounded border border-amber-500 p-3 whitespace-pre-wrap">{notice}</p>}
          {children}
        </main>
      </body>
    </html>
  );
}

import Link from "next/link";
import SignOut from "@/components/SignOut";
import { getUser } from "@/lib/session";
import "./globals.css";

export const metadata = { title: "Commons forum" };

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <header className="border-b-4 border-emerald-800">
          <nav className="mx-auto flex max-w-3xl items-center gap-4 p-4">
            <Link
              href="/"
              className="mr-auto text-2xl font-black tracking-tight"
            >
              Commons
            </Link>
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
        <main className="mx-auto max-w-3xl p-4">{children}</main>
      </body>
    </html>
  );
}

import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import LogoutButton from "@/components/LogoutButton";
import { getUser } from "@/lib/server";
import "./globals.css";

const font = Bricolage_Grotesque({ subsets: ["latin", "vietnamese"], variable: "--font-body" });
export const metadata = { title: "Forum" };

export default async function Layout({ children }) {
  const user = await getUser();
  return (
    <html lang="en" className={font.variable}>
      <body className="min-h-screen bg-paper font-sans text-ink">
        <header className="border-b-4 border-brand">
          <nav className="mx-auto flex max-w-3xl flex-wrap items-center gap-4 p-4">
            <Link href="/" className="mr-auto text-2xl font-extrabold">Forum</Link>
            {user ? (<><span>{user.name}</span><Link href="/new" className="btn">New thread</Link><LogoutButton /></>)
              : <Link href="/login" className="btn">Log in</Link>}
          </nav>
        </header>
        <main className="mx-auto max-w-3xl p-4 py-8">{children}</main>
      </body>
    </html>
  );
}

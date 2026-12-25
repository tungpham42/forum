import { notFound } from "next/navigation";
import ThreadList from "@/components/ThreadList";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function Category({ params }: { params: Promise<{ category: string }> }) {
  const category = decodeURIComponent((await params).category);
  if (!(await getSettings()).categories.includes(category)) notFound();
  return <ThreadList category={category} />;
}

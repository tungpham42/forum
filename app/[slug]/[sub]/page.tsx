import { notFound } from "next/navigation";
import { cache } from "react";
import ThreadList from "@/components/ThreadList";
import { categoryLabel } from "@/lib/categories";
import { getSettings } from "@/lib/settings";
import { categorySlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; sub: string }> };

// Two-segment paths are only ever subcategories; threads stay at the root.
const resolve = cache(async (slug: string, sub: string) => {
  const path = `${decodeURIComponent(slug)}/${decodeURIComponent(sub)}`;
  const { categories } = await getSettings();
  return categories.find((c) => categorySlug(c) === path) ?? notFound();
});

export async function generateMetadata({ params }: Props) {
  const { slug, sub } = await params;
  const category = await resolve(slug, sub);
  const { title } = await getSettings();
  return { title: `${categoryLabel(category)} | Diễn đàn ${title}` };
}

export default async function Page({ params }: Props) {
  const { slug, sub } = await params;
  return <ThreadList category={await resolve(slug, sub)} />;
}

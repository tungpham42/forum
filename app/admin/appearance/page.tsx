import ThemeEditor from "@/components/ThemeEditor";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function Appearance() {
  await requireStaff(true);
  const { theme, title } = await getSettings();
  return <ThemeEditor saved={theme} title={title} />;
}

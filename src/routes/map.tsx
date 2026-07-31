import { createFileRoute } from "@tanstack/react-router";
import { Hammer } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Карта находок — Flora KZ" },
      {
        name: "description",
        content: "Карта наблюдений дикой флоры Казахстана — раздел в разработке.",
      },
      { property: "og:title", content: "Карта находок — Flora KZ" },
      { property: "og:description", content: "География находок появится в следующем обновлении." },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { t } = useI18n();

  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <span className="label-mono">{t("nav.map")}</span>
      <h1 className="mt-3 text-4xl md:text-5xl">{t("map.title")}</h1>

      <div className="surface-card mt-10 flex flex-col items-center gap-4 px-8 py-20 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-secondary">
          <Hammer className="size-6 text-primary" />
        </span>
        <h2 className="text-2xl">{t("map.wipTitle")}</h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{t("map.wipText")}</p>
      </div>
    </main>
  );
}

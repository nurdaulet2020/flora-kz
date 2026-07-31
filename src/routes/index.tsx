import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, ArrowUpRight } from "lucide-react";
import hero from "@/assets/hero-steppe.jpg";
import { plants } from "@/data/flora";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flora KZ — определитель дикой флоры Казахстана" },
      {
        name: "description",
        content:
          "Сфотографируйте растение — нейросеть узнает вид дикой флоры Казахстана. Загрузка до 200 фото, офлайн-режим, панель биолога.",
      },
      { property: "og:title", content: "Flora KZ — определитель дикой флоры Казахстана" },
      {
        property: "og:description",
        content:
          "Сфотографируйте растение — нейросеть узнает вид дикой флоры Казахстана. Загрузка до 200 фото, офлайн-режим, панель биолога.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useI18n();

  const features = [
    { to: "/identify", title: t("home.f1"), sub: t("home.f1s") },
    { to: "/upload", title: t("home.f2"), sub: t("home.f2s") },
    { to: "/journal", title: t("home.f3"), sub: t("home.f3s") },
    { to: "/biologist", title: t("home.f4"), sub: t("home.f4s") },
  ] as const;

  return (
    <main>
      <section className="relative h-[92vh] min-h-[560px] w-full overflow-hidden">
        <img
          src={hero}
          alt="Ковыльная степь Казахстана на закате"
          width={1920}
          height={1200}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="hero-veil absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between px-6 py-8 md:px-12">
          <div className="flex items-center justify-between text-primary-foreground/80">
            <span className="label-mono !text-primary-foreground/80">{t("home.eyebrow")}</span>
            <span className="label-mono !text-primary-foreground/80 pr-24">{t("home.species")}</span>
          </div>

          <div className="max-w-xl">
            <h1 className="font-display text-6xl leading-[0.95] text-primary-foreground md:text-8xl">
              Flora
              <br />
              <em className="italic">Kazakhstan</em>
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-primary-foreground/85 md:text-base">
              {t("home.lead")}
            </p>

            <Link
              to="/identify"
              className="mt-10 flex items-center justify-between rounded-full bg-card px-6 py-4 shadow-xl transition-transform hover:-translate-y-0.5"
            >
              <span className="text-sm font-medium">{t("home.cta")}</span>
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Camera className="size-5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 md:px-12">
        <div className="flex items-baseline justify-between">
          <h2 className="text-3xl md:text-4xl">{t("home.featuresTitle")}</h2>
          <span className="label-mono">04</span>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {features.map((f) => (
            <Link
              key={f.to}
              to={f.to}
              className="surface-card group flex min-h-40 flex-col justify-between p-6 transition-colors hover:bg-secondary"
            >
              <ArrowUpRight className="size-5 text-primary transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              <div>
                <div className="text-lg font-medium">{f.title}</div>
                <div className="text-sm text-muted-foreground">{f.sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-secondary px-6 py-16 md:px-12">
        <span className="label-mono">{t("home.redLabel")}</span>
        <h2 className="mt-3 max-w-2xl text-3xl md:text-4xl">{t("home.redTitle")}</h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {t("home.redText")}
        </p>
      </section>

      <section className="px-6 py-16 md:px-12">
        <div className="flex items-baseline justify-between">
          <h2 className="text-3xl md:text-4xl">{t("home.collection")}</h2>
          <span className="label-mono">{t("home.herbarium")}</span>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {plants.map((p) => (
            <article key={p.id} className="surface-card overflow-hidden">
              <img
                src={p.image}
                alt={p.name}
                loading="lazy"
                width={1024}
                height={1280}
                className="h-64 w-full object-cover"
              />
              <div className="p-5">
                <span className="label-mono">{p.status}</span>
                <h3 className="mt-2 text-xl">{p.name}</h3>
                <p className="font-display italic text-muted-foreground">{p.latin}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.note}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-border px-6 py-10 text-sm text-muted-foreground md:px-12">
        {t("home.footer")}
      </footer>
    </main>
  );
}

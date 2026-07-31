import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LANGS, useI18n } from "@/lib/i18n";
import { getApiBase, setApiBase } from "@/lib/api";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Настройки — Flora KZ" },
      { name: "description", content: "Язык интерфейса и адрес Python API для приложения Flora KZ." },
      { property: "og:title", content: "Настройки — Flora KZ" },
      { property: "og:description", content: "Выбор языка и подключение к серверу модели." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => setUrl(getApiBase()), []);

  return (
    <main className="mx-auto max-w-xl px-6 py-14">
      <span className="label-mono">Flora · KZ</span>
      <h1 className="mt-3 text-4xl">{t("settings.title")}</h1>

      <section className="mt-10">
        <span className="label-mono">{t("settings.lang")}</span>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={`rounded-xl border px-3 py-3 text-sm transition-colors ${
                lang === l.code
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-secondary"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <span className="label-mono">{t("settings.api")}</span>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="http://localhost:8000"
          className="mt-3 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={() => {
            setApiBase(url);
            setSaved(true);
          }}
          className="mt-4 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
        >
          {t("settings.save")}
        </button>
        {saved && <span className="ml-3 text-sm text-primary">✓</span>}
      </section>
    </main>
  );
}

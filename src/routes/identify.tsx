
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Camera, Loader2, RotateCcw, Sparkles, ExternalLink } from "lucide-react";
import { plants } from "@/data/flora";
import { useI18n } from "@/lib/i18n";
import { getApiBase, type Prediction } from "@/lib/api";

const CLAUDE_ARTIFACT_URL =
  "https://claude.ai/artifact/GMKH858WfuRngxw6fEbPCi";

export const Route = createFileRoute("/identify")({
  head: () => ({
    meta: [
      { title: "Определить растение — Flora KZ" },
      {
        name: "description",
        content:
          "Загрузите фотографию растения и получите предполагаемый вид, семейство и охранный статус.",
      },
      { property: "og:title", content: "Определить растение — Flora KZ" },
      {
        property: "og:description",
        content: "Фото → определение растения за секунды.",
      },
    ],
  }),
  component: Identify,
});

function Identify() {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState<Prediction[] | null>(null);
  const [demo, setDemo] = useState<(typeof plants)[number] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onFile(file: File) {
    setPredictions(null);
    setDemo(null);
    setNotice(null);
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("photo", file, "photo.jpg");

      const res = await fetch(`${getApiBase()}/api/classify`, {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();

      if (data.ready && data.predictions?.length) {
        setPredictions(data.predictions);
      } else {
        setNotice(t("identify.notReady"));
      }
    } catch {
      setNotice(t("identify.offline"));
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview(null);
    setPredictions(null);
    setDemo(null);
    setNotice(null);
    setLoading(false);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <span className="label-mono">{t("identify.badge")}</span>

      <h1 className="mt-3 text-4xl md:text-5xl">
        {t("identify.title")}
      </h1>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {t("identify.lead")}
      </p>

      {/* AI assistant */}
      <a
        href={CLAUDE_ARTIFACT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group mt-7 flex w-full items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4 transition-all hover:border-primary/40 hover:bg-primary/10"
      >
        <span className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </span>

          <span className="text-left">
            <span className="block text-sm font-semibold">
              AI-помощник Flora KZ
            </span>
            <span className="mt-1 block text-xs text-muted-foreground">
              Дополнительный инструмент определения растений
            </span>
          </span>
        </span>

        <ExternalLink className="size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void onFile(file);
          }
        }}
      />

      {!preview ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-8 flex w-full flex-col items-center gap-4 rounded-3xl border border-dashed border-border bg-card py-20 transition-colors hover:bg-secondary"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Camera className="size-7" />
          </span>

          <span className="text-sm font-medium">
            {t("identify.upload")}
          </span>

          <span className="text-xs text-muted-foreground">
            {t("identify.formats")}
          </span>
        </button>
      ) : (
        <div className="mt-8 space-y-6">
          <img
            src={preview}
            alt="Загруженная фотография растения"
            className="h-80 w-full rounded-3xl object-cover"
          />

          {loading && (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              {t("identify.analyzing")}
            </div>
          )}

          {predictions && (
            <div className="surface-card p-6">
              <span className="label-mono">
                Top-{predictions.length}
              </span>

              <ul className="mt-4 space-y-3">
                {predictions.map((p, index) => (
                  <li key={`${p.species}-${index}`}>
                    <div className="flex justify-between text-sm">
                      <span className="font-display italic">
                        {p.species}
                      </span>

                      <span className="text-muted-foreground">
                        {Math.round(p.confidence * 100)}%
                      </span>
                    </div>

                    <span className="mt-2 block h-1.5 rounded-full bg-secondary">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, p.confidence * 100)
                          )}%`,
                        }}
                      />
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-xs text-muted-foreground">
                Результат является прогнозом модели, а не гарантированным
                определением вида.
              </p>
            </div>
          )}

          {notice && (
            <p className="rounded-2xl bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
              {notice}
            </p>
          )}

          {demo && (
            <div className="surface-card p-6">
              <span className="label-mono">{demo.status}</span>

              <h2 className="mt-2 text-3xl">{demo.name}</h2>

              <p className="font-display italic text-muted-foreground">
                {demo.latin}
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="label-mono">
                    {t("identify.family")}
                  </dt>
                  <dd className="mt-1">{demo.family}</dd>
                </div>

                <div>
                  <dt className="label-mono">
                    {t("identify.range")}
                  </dt>
                  <dd className="mt-1">{demo.region}</dd>
                </div>
              </dl>

              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                {demo.note}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 text-sm text-primary"
          >
            <RotateCcw className="size-4" />
            {t("identify.another")}
          </button>
        </div>
      )}
    </main>
  );
}

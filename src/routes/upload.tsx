import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Camera, Images, Loader2, Trash2, UploadCloud, X, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { addToQueue, syncQueue, clearQueue, queueStats, resetErrors, type QueueStats } from "@/lib/queue";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Загрузка фотографий — Flora KZ" },
      {
        name: "description",
        content:
          "Загрузите до 200 снимков растений разом. Работает офлайн: фото сохраняются на устройстве и уходят на сервер при появлении сети.",
      },
      { property: "og:title", content: "Загрузка фотографий — Flora KZ" },
      {
        property: "og:description",
        content: "До 200 снимков за раз, офлайн-очередь и геопривязка находок.",
      },
    ],
  }),
  component: UploadPage,
});

const MAX_PHOTOS = 200;

type Picked = { id: string; file: File; url: string };

function UploadPage() {
  const { t } = useI18n();
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState<Picked[]>([]);
  const [place, setPlace] = useState("");
  const [email, setEmail] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [online, setOnline] = useState(true);
  const [stats, setStats] = useState<QueueStats>({ pending: 0, failed: 0, sentTotal: 0, lastError: null });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = async () => setStats(await queueStats());

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => {
      setOnline(true);
      syncQueue().then(refresh);
    };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    refresh();
    const timer = window.setInterval(refresh, 5000);
    navigator.geolocation?.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => setCoords(null),
      { enableHighAccuracy: true, timeout: 8000 },
    );
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.clearInterval(timer);
    };
  }, []);

  function pick(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - photos.length;
    const next = Array.from(files)
      .slice(0, room)
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        url: URL.createObjectURL(file),
      }));
    setPhotos((p) => [...p, ...next]);
  }

  async function submit() {
    if (!photos.length) return;
    setBusy(true);
    const capturedAt = new Date().toISOString();

    for (const p of photos) {
      await addToQueue({
        client_uuid: p.id,
        blob: p.file,
        latitude: coords?.lat ?? null,
        longitude: coords?.lon ?? null,
        location_name: place,
        user_email: email,
        captured_at: capturedAt,
        synced: false,
      });
    }

    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
    const sent = await syncQueue();
    await refresh();
    setBusy(false);
    setMsg(sent > 0 ? `${t("upload.sent")}: ${sent}` : t("upload.saved"));
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <div className="flex items-center gap-3">
        <span className="label-mono">{t("nav.upload")}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] ${
            online ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
          }`}
        >
          {online ? t("upload.online") : t("upload.offlineBadge")}
        </span>
      </div>
      <h1 className="mt-3 text-4xl md:text-5xl">{t("upload.title")}</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("upload.lead")}</p>

      {/* Статус очереди */}
      <section className="surface-card mt-8 p-5">
        <div className="flex items-center justify-between">
          <span className="label-mono">{t("upload.statusTitle")}</span>
          <span className={`text-[11px] ${online ? "text-primary" : "text-muted-foreground"}`}>
            {online ? t("upload.online") : t("upload.offlineBadge")}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <StatCell icon={<Clock className="size-4" />} value={stats.pending} label={t("upload.stWaiting")} />
          <StatCell
            icon={<CheckCircle2 className="size-4 text-primary" />}
            value={stats.sentTotal}
            label={t("upload.stSent")}
          />
          <StatCell
            icon={<AlertTriangle className={`size-4 ${stats.failed ? "text-destructive" : ""}`} />}
            value={stats.failed}
            label={t("upload.stFailed")}
          />
        </div>
        {stats.failed > 0 && (
          <p className="mt-4 text-xs text-destructive">
            {t("upload.errHint")} {stats.lastError ? `(${stats.lastError})` : ""}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <button
            onClick={async () => {
              await resetErrors();
              await syncQueue();
              await refresh();
            }}
            className="text-primary"
          >
            {t("upload.retry")}
          </button>
          <button
            onClick={async () => {
              await syncQueue();
              await refresh();
            }}
            className="text-primary"
          >
            {t("upload.sync")}
          </button>
          <button
            onClick={async () => {
              await clearQueue();
              await refresh();
            }}
            className="ml-auto flex items-center gap-1 text-muted-foreground"
          >
            <Trash2 className="size-4" /> {t("upload.clear")}
          </button>
        </div>
      </section>

      <input
        ref={camRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        hidden
        onChange={(e) => pick(e.target.files)}
      />
      <input
        ref={galRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => pick(e.target.files)}
      />

      <div className="mt-8 grid grid-cols-2 gap-3">
        <button
          onClick={() => camRef.current?.click()}
          className="surface-card flex items-center justify-center gap-2 py-5 text-sm font-medium transition-colors hover:bg-secondary"
        >
          <Camera className="size-5 text-primary" /> {t("upload.camera")}
        </button>
        <button
          onClick={() => galRef.current?.click()}
          className="surface-card flex items-center justify-center gap-2 py-5 text-sm font-medium transition-colors hover:bg-secondary"
        >
          <Images className="size-5 text-primary" /> {t("upload.gallery")}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {t("upload.selected")}: {photos.length} / {MAX_PHOTOS}
        </span>
        <span>{t("upload.limit")}</span>
      </div>

      {photos.length > 0 && (
        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {photos.map((p) => (
            <div key={p.id} className="relative aspect-square overflow-hidden rounded-xl">
              <img src={p.url} alt="" loading="lazy" className="size-full object-cover" />
              <button
                onClick={() => {
                  URL.revokeObjectURL(p.url);
                  setPhotos((list) => list.filter((x) => x.id !== p.id));
                }}
                aria-label="remove"
                className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-background/80"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 space-y-4">
        <label className="block">
          <span className="label-mono">{t("upload.place")}</span>
          <input
            value={place}
            onChange={(e) => setPlace(e.target.value.slice(0, 120))}
            className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <label className="block">
          <span className="label-mono">{t("upload.email")}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value.slice(0, 255))}
            className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <p className="text-xs text-muted-foreground">
          {coords ? `${t("upload.geoOn")}: ${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}` : t("upload.geoOff")}
        </p>
      </div>

      <button
        onClick={submit}
        disabled={!photos.length || busy}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-40"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <UploadCloud className="size-4" />}
        {t("upload.send")}
      </button>

      {msg && <p className="mt-4 text-center text-sm text-primary">{msg}</p>}
    </main>
  );
}

function StatCell({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-xl bg-secondary/60 p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-muted-foreground">{icon}</div>
      <div className="font-display mt-1 text-2xl text-primary">{value}</div>
      <div className="label-mono mt-0.5">{label}</div>
    </div>
  );
}

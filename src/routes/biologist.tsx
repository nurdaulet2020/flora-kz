import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Loader2, LogOut, ShieldCheck, SkipForward } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  getApiBase,
  getReviewerToken,
  setReviewerToken,
  authHeaders,
  type Prediction,
} from "@/lib/api";

export const Route = createFileRoute("/biologist")({
  head: () => ({
    meta: [
      { title: "Панель биолога — Flora KZ" },
      {
        name: "description",
        content:
          "Разметка сырых наблюдений: доступ по токену, снимок закрепляется за биологом, подсказки модели — в один клик.",
      },
      { property: "og:title", content: "Панель биолога — Flora KZ" },
      { property: "og:description", content: "Разметка видов в один клик, без дублей и путаницы." },
    ],
  }),
  component: BiologistPage,
});

type Task = {
  id: number;
  photo_url: string;
  location_name: string | null;
  captured_at: string;
  latitude: number | null;
  longitude: number | null;
  predictions: Prediction[];
  lease_token: string;
};

type Stats = { total: number; reviewed: number; pending: number };
type Me = { name: string; role: string };

function BiologistPage() {
  const { t } = useI18n();
  const [me, setMe] = useState<Me | null>(null);
  const [tokenInput, setTokenInput] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [task, setTask] = useState<Task | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [species, setSpecies] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Проверка токена на сервере: только назначенный биолог получает доступ. */
  const verify = useCallback(async (token: string) => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await fetch(`${getApiBase()}/api/auth/me`, {
        headers: { "X-Reviewer-Token": token },
      });
      if (res.ok) {
        setReviewerToken(token);
        setMe(await res.json());
      } else {
        setReviewerToken("");
        setMe(null);
        setAuthError(res.status === 401 || res.status === 403 ? "bad" : "server");
      }
    } catch {
      setAuthError("server");
    }
    setAuthBusy(false);
  }, []);

  useEffect(() => {
    const saved = getReviewerToken();
    if (saved) verify(saved);
  }, [verify]);

  const loadStats = useCallback(async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/stats`, { headers: authHeaders() });
      if (res.ok) setStats(await res.json());
    } catch {
      /* сервер не поднят — статистика просто не показывается */
    }
  }, []);

  const nextTask = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSpecies("");
    try {
      const res = await fetch(`${getApiBase()}/api/review/next`, { headers: authHeaders() });
      if (res.status === 401 || res.status === 403) {
        setReviewerToken("");
        setMe(null);
      } else if (res.status === 204) {
        setTask(null);
      } else {
        setTask(await res.json());
      }
      await loadStats();
    } catch {
      setError(t("bio.noServer"));
    }
    setLoading(false);
  }, [loadStats, t]);

  useEffect(() => {
    if (me) loadStats();
  }, [me, loadStats]);

  async function send(action: "submit" | "skip") {
    if (!task) return;
    if (action === "submit" && !species.trim()) return;
    setLoading(true);
    try {
      await fetch(`${getApiBase()}/api/review/${task.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          lease_token: task.lease_token,
          species: action === "submit" ? species.trim() : null,
          action,
        }),
      });
    } catch {
      setError(t("bio.noServer"));
    }
    setLoading(false);
    await nextTask();
  }

  /* ---------- экран входа ---------- */
  if (!me) {
    return (
      <main className="mx-auto max-w-md px-6 py-20">
        <span className="label-mono">{t("nav.biologist")}</span>
        <h1 className="mt-3 text-4xl">{t("auth.title")}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("auth.lead")}</p>

        <label className="mt-8 block">
          <span className="label-mono">{t("auth.token")}</span>
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tokenInput.trim() && verify(tokenInput.trim())}
            placeholder="••••••••"
            className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </label>

        <button
          onClick={() => verify(tokenInput.trim())}
          disabled={!tokenInput.trim() || authBusy}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-medium text-primary-foreground disabled:opacity-40"
        >
          {authBusy ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
          {t("auth.enter")}
        </button>

        {authError && (
          <p className="mt-4 text-sm text-destructive">
            {authError === "bad" ? t("auth.bad") : t("bio.noServer")}
          </p>
        )}
        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">{t("auth.hint")}</p>
      </main>
    );
  }

  /* ---------- рабочая панель ---------- */
  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <div className="flex items-center justify-between">
        <span className="label-mono">{t("nav.biologist")}</span>
        <button
          onClick={() => {
            setReviewerToken("");
            setMe(null);
            setTask(null);
          }}
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <LogOut className="size-3.5" /> {t("auth.logout")}
        </button>
      </div>
      <h1 className="mt-3 text-4xl md:text-5xl">{t("bio.title")}</h1>
      <p className="mt-2 text-sm text-primary">
        {me.name} · {me.role}
      </p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("bio.lead")}</p>

      {stats && (
        <div className="mt-8 grid grid-cols-3 gap-3">
          {[
            { l: t("bio.total"), v: stats.total },
            { l: t("bio.reviewed"), v: stats.reviewed },
            { l: t("bio.pending"), v: stats.pending },
          ].map((s) => (
            <div key={s.l} className="surface-card p-4 text-center">
              <div className="font-display text-2xl text-primary">{s.v}</div>
              <div className="label-mono mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={nextTask}
        disabled={loading}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-medium text-primary-foreground disabled:opacity-40"
      >
        {loading && <Loader2 className="size-4 animate-spin" />}
        {t("bio.next")}
      </button>

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      {!task && !error && !loading && (
        <p className="mt-10 text-center text-sm text-muted-foreground">{t("bio.empty")}</p>
      )}

      {task && (
        <div className="surface-card mt-8 overflow-hidden">
          <img src={task.photo_url} alt="" className="h-80 w-full object-cover" />
          <div className="space-y-5 p-6">
            <div className="label-mono">
              {task.location_name || "—"} · {new Date(task.captured_at).toLocaleDateString()}
            </div>

            {task.predictions?.length > 0 && (
              <div>
                <span className="label-mono">{t("bio.hints")}</span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {task.predictions.slice(0, 3).map((p) => (
                    <button
                      key={p.species}
                      onClick={() => setSpecies(p.species)}
                      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                        species === p.species
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:bg-secondary"
                      }`}
                    >
                      {p.species} · {Math.round(p.confidence * 100)}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            <label className="block">
              <span className="label-mono">{t("bio.manual")}</span>
              <input
                value={species}
                onChange={(e) => setSpecies(e.target.value.slice(0, 120))}
                className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => send("submit")}
                disabled={!species.trim() || loading}
                className="flex-1 rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground disabled:opacity-40"
              >
                {t("bio.submit")}
              </button>
              <button
                onClick={() => send("skip")}
                className="flex items-center gap-2 rounded-full border border-border px-5 text-sm text-muted-foreground"
              >
                <SkipForward className="size-4" /> {t("bio.skip")}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Globe, Settings } from "lucide-react";
import { LANGS, useI18n } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[1];

  return (
    <div ref={ref} className="fixed right-4 top-4 z-[60]">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Language"
        className="flex items-center gap-2 rounded-full border border-border bg-card/85 px-3 py-2 text-xs font-medium tracking-wide backdrop-blur-md transition-colors hover:bg-secondary"
      >
        <Globe className="size-4 text-primary" />
        {current.short}
      </button>

      {open && (
        <ul className="absolute right-0 mt-2 w-40 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
          {LANGS.map((l) => (
            <li key={l.code}>
              <button
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-secondary"
              >
                {l.label}
                {l.code === lang && <Check className="size-4 text-primary" />}
              </button>
            </li>
          ))}
          <li className="border-t border-border">
            <Link
              to="/settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-secondary"
            >
              <Settings className="size-4" /> {t("settings.title")}
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}

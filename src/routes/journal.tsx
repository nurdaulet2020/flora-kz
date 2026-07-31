import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { deleteNote, listNotes, saveNote, type Note } from "@/lib/notes";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Заметки — Flora KZ" },
      {
        name: "description",
        content: "Личные полевые заметки: свой текст и свои фотографии, всё хранится на устройстве.",
      },
      { property: "og:title", content: "Заметки — Flora KZ" },
      { property: "og:description", content: "Пишите и сохраняйте свои наблюдения о растениях." },
    ],
  }),
  component: NotesPage,
});

function NotesPage() {
  const { t } = useI18n();
  const [notes, setNotes] = useState<Note[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const refresh = async () => setNotes(await listNotes());

  useEffect(() => {
    refresh();
  }, []);

  function reset() {
    setOpen(false);
    setEditingId(null);
    setTitle("");
    setText("");
    setFiles([]);
  }

  async function submit() {
    if (!title.trim() && !text.trim() && !files.length) return;
    const now = new Date().toISOString();
    const existing = editingId ? notes.find((n) => n.id === editingId) : null;
    await saveNote({
      id: editingId ?? crypto.randomUUID(),
      title: title.trim().slice(0, 120),
      text: text.trim(),
      photos: [...(existing?.photos ?? []), ...files],
      created_at: existing?.created_at ?? now,
      updated_at: now,
    });
    reset();
    await refresh();
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-14">
      <span className="label-mono">
        {notes.length} {t("notes.records")}
      </span>
      <h1 className="mt-3 text-4xl md:text-5xl">{t("notes.title")}</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("notes.lead")}</p>

      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-medium text-primary-foreground"
        >
          <Plus className="size-4" /> {t("notes.new")}
        </button>
      )}

      {open && (
        <section className="surface-card mt-8 space-y-4 p-5">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 120))}
            placeholder={t("notes.titlePh")}
            className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("notes.textPh")}
            rows={6}
            className="w-full resize-y rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files ?? [])])}
          />
          {files.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {files.map((f, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-xl">
                  <img src={URL.createObjectURL(f)} alt="" className="size-full object-cover" />
                  <button
                    aria-label="remove"
                    onClick={() => setFiles((list) => list.filter((_, j) => j !== i))}
                    className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-background/80"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm"
            >
              <ImagePlus className="size-4" /> {t("notes.addPhoto")}
            </button>
            <button
              onClick={submit}
              className="rounded-full bg-primary px-6 py-2 text-sm font-medium text-primary-foreground"
            >
              {t("notes.save")}
            </button>
            <button onClick={reset} className="text-sm text-muted-foreground">
              {t("notes.cancel")}
            </button>
          </div>
        </section>
      )}

      {notes.length === 0 && !open && (
        <p className="mt-14 text-center text-sm text-muted-foreground">{t("notes.empty")}</p>
      )}

      <div className="mt-8 space-y-4">
        {notes.map((n) => (
          <article key={n.id} className="surface-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg">{n.title || t("notes.untitled")}</h2>
                <div className="label-mono mt-1">{new Date(n.updated_at).toLocaleString()}</div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setEditingId(n.id);
                    setTitle(n.title);
                    setText(n.text);
                    setFiles([]);
                    setOpen(true);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-sm text-primary"
                >
                  {t("notes.edit")}
                </button>
                <button
                  aria-label={t("notes.delete")}
                  onClick={async () => {
                    await deleteNote(n.id);
                    await refresh();
                  }}
                  className="text-muted-foreground"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            {n.text && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{n.text}</p>}
            {n.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {n.photos.map((b, i) => (
                  <img
                    key={i}
                    src={URL.createObjectURL(b)}
                    alt=""
                    loading="lazy"
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}

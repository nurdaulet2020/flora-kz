import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Панель исследователя — Flora KZ" },
      {
        name: "description",
        content: "Метрики модели: 19 000 снимков, 51 класс, точность по группам видов.",
      },
      { property: "og:title", content: "Панель исследователя — Flora KZ" },
      { property: "og:description", content: "Качество распознавания и покрытие датасета." },
    ],
  }),
  component: Research,
});

const stats = [
  { label: "Снимков в датасете", value: "19 042" },
  { label: "Классов видов", value: "51" },
  { label: "Top-1 точность", value: "93.4%" },
  { label: "Top-5 точность", value: "99.1%" },
];

const classes = [
  { name: "Тюльпаны (7 видов)", acc: 96 },
  { name: "Ирисы (5 видов)", acc: 92 },
  { name: "Злаки и ковыли (9 видов)", acc: 84 },
  { name: "Полыни (6 видов)", acc: 79 },
  { name: "Древесные (11 видов)", acc: 95 },
];

function Research() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <span className="label-mono">Модель v2 · июль 2026</span>
      <h1 className="mt-3 text-4xl md:text-5xl">Панель исследователя</h1>

      <div className="mt-10 grid grid-cols-2 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="surface-card p-6">
            <div className="font-display text-4xl text-primary">{s.value}</div>
            <div className="label-mono mt-2">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-14 text-2xl">Точность по группам</h2>
      <ul className="mt-6 space-y-4">
        {classes.map((c) => (
          <li key={c.name}>
            <div className="flex justify-between text-sm">
              <span>{c.name}</span>
              <span className="text-muted-foreground">{c.acc}%</span>
            </div>
            <span className="mt-2 block h-1.5 rounded-full bg-secondary">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${c.acc}%` }}
              />
            </span>
          </li>
        ))}
      </ul>

      <div className="surface-card mt-14 bg-secondary p-6 text-sm leading-relaxed text-muted-foreground">
        Слабые классы — злаки и полыни: близкая морфология и мало кадров в фазе
        цветения. Приоритет следующего сбора данных: Бетпак-Дала, июнь–июль.
      </div>
    </main>
  );
}

import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({
      href: "https://eric-roots-lions-swing.trycloudflare.com",
    });
  },
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6 text-center">
      <p>
        Перенаправление на{" "}
        <a
          href="https://eric-roots-lions-swing.trycloudflare.com"
          className="underline"
        >
          Flora KZ
        </a>
        ...
      </p>
    </main>
  );
}

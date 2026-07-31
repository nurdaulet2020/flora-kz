import { Link } from "@tanstack/react-router";
import { Home, UploadCloud, NotebookPen, FlaskConical, Camera } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function BottomNav() {
  const { t } = useI18n();

  const items = [
    { to: "/", label: t("nav.home"), icon: Home },
    { to: "/upload", label: t("nav.upload"), icon: UploadCloud },
    { to: "/biologist", label: t("nav.biologist"), icon: FlaskConical },
    { to: "/journal", label: t("nav.journal"), icon: NotebookPen },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl items-end justify-between px-6 py-2">
        {items.slice(0, 2).map((i) => (
          <NavItem key={i.to} {...i} />
        ))}
        <Link
          to="/identify"
          aria-label={t("nav.identify")}
          className="-mt-6 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105"
        >
          <Camera className="size-6" />
        </Link>
        {items.slice(2).map((i) => (
          <NavItem key={i.to} {...i} />
        ))}
      </div>
    </nav>
  );
}

function NavItem({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon: typeof Home;
}) {
  return (
    <Link
      to={to}
      className="flex w-16 flex-col items-center gap-1 py-2 text-muted-foreground transition-colors hover:text-primary"
      activeProps={{ className: "text-primary" }}
      activeOptions={{ exact: to === "/" }}
    >
      <Icon className="size-5" />
      <span className="text-[11px]">{label}</span>
    </Link>
  );
}

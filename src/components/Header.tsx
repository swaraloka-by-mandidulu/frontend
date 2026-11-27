import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export function Header({ query, onQueryChange }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `transition ${isActive ? "text-amber" : "text-muted hover:text-cream"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:gap-5 sm:px-6 lg:px-10">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber text-ink shadow-[0_0_24px_rgba(240,169,60,0.25)]">
            <Icon name="wave" className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block text-[13px] font-extrabold tracking-tight sm:text-sm">SWARALOKA</span>
            <span className="block text-[9px] font-semibold tracking-[0.2em] text-amber">SAMPLE NUSANTARA</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-6 text-[13px] font-medium lg:flex">
          <NavLink to="/" end className={linkClass}>
            Beranda
          </NavLink>
          <NavLink to="/instrumen" className={linkClass}>
            Instrumen
          </NavLink>
          <NavLink to="/katalog" className={linkClass}>
            Katalog
          </NavLink>
        </nav>

        <div className="relative ml-auto w-full max-w-sm">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onFocus={() => {
              if (location.pathname !== "/katalog") navigate("/katalog");
            }}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Cari di hasil katalog..."
            aria-label="Cari sample"
            className="h-10 w-full rounded-xl border border-line bg-surface-2/80 pl-9 pr-3 text-[13px] text-cream placeholder:text-muted/70 outline-none transition focus:border-amber/60 focus:ring-2 focus:ring-amber/10"
          />
        </div>

        <ThemeToggle />

        <div className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-amber/40 bg-amber/10 text-[11px] font-bold text-amber md:grid">
          SL
        </div>
      </div>
    </header>
  );
}

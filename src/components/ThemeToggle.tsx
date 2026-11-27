import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

type Theme = "dark" | "light";

const STORAGE_KEY = "swaraloka-theme";

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const timer = useRef<number | undefined>(undefined);

  function animateChange() {
    document.documentElement.classList.add("theme-animating");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      document.documentElement.classList.remove("theme-animating");
    }, 340);
  }

  function applyTheme(next: Theme, persist = true) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* mode tetap berubah walau localStorage tidak tersedia */
      }
    }
    animateChange();
  }

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        setTheme(event.newValue);
        document.documentElement.dataset.theme = event.newValue;
        animateChange();
      }
    }
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.clearTimeout(timer.current);
    };
  }, []);

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => applyTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={isDark ? "Mode terang" : "Mode gelap"}
      className="theme-toggle grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface-2/70 text-amber transition hover:border-amber/50 hover:bg-amber/10"
    >
      <Icon name={isDark ? "sun" : "moon"} className="h-4 w-4" />
    </button>
  );
}

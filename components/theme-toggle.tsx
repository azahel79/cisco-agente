"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";

type ThemeMode = "dark" | "light";

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("cisco-agent-theme") as ThemeMode | null;
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const initialTheme = storedTheme || (prefersLight ? "light" : "dark");
    applyTheme(initialTheme);
    setTheme(initialTheme);
  }, []);

  function applyTheme(nextTheme: ThemeMode) {
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(nextTheme);
    window.localStorage.setItem("cisco-agent-theme", nextTheme);
  }

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }

  return (
    <button
      aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
      className={`grid h-9 w-9 place-items-center rounded-full border border-outline-variant/20 bg-surface-container-high/70 text-on-surface-variant transition-all hover:border-primary/40 hover:text-primary ${className}`}
      onClick={toggleTheme}
      title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
      type="button"
    >
      <Icon name={theme === "dark" ? "light_mode" : "dark_mode"} />
    </button>
  );
}


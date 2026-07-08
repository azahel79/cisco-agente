"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { createClient } from "@/lib/supabase/client";

const navItems = [
  { href: "/dashboard", label: "Nueva consulta", shortLabel: "Consulta", icon: "add_box" },
  { href: "/historial", label: "Historial", shortLabel: "Historial", icon: "history" },
  { href: "/favoritos", label: "Favoritos", shortLabel: "Favoritos", icon: "star" },
  { href: "/comandos", label: "Comandos Cisco", shortLabel: "Comandos", icon: "terminal" },
  { href: "/perfil", label: "Perfil", shortLabel: "Perfil", icon: "account_circle" }
];

type AppShellProps = {
  children: React.ReactNode;
  title?: string;
};

type ThemeMode = "dark" | "light";

export function AppShell({ children, title = "Cisco Support Agent" }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [search, setSearch] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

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

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = search.trim();
    if (!value) return;
    router.push(`/historial?buscar=${encodeURIComponent(value)}`);
  }

  async function logout() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/login");
  }

  const sidebar = (
    <aside className="flex h-full w-64 flex-col border-r border-outline-variant/20 bg-surface-container-lowest/90 px-md py-lg shadow-xl backdrop-blur-xl">
      <div className="mb-xl flex items-center justify-between gap-xs">
        <div className="flex items-center gap-xs">
          <Icon className="text-3xl text-primary" fill name="terminal" />
          <div className="flex flex-col">
            <span className="font-headline-md text-headline-md font-bold text-primary">
              Cisco Agent
            </span>
            <span className="font-label-md text-label-md uppercase tracking-widest text-on-surface-variant/70">
              Soporte de redes
            </span>
          </div>
        </div>
        <button className="text-on-surface-variant md:hidden" onClick={() => setMobileSidebarOpen(false)} type="button">
          <Icon name="close" />
        </button>
      </div>

      <nav className="flex-1 space-y-xs">
        {navItems.slice(0, 4).map((item) => <NavLink active={pathname === item.href} item={item} key={item.href} onClick={() => setMobileSidebarOpen(false)} />)}
      </nav>

      <div className="space-y-xs border-t border-outline-variant/10 pt-lg">
        <NavLink active={pathname === "/perfil"} item={navItems[4]} onClick={() => setMobileSidebarOpen(false)} />
        <button
          className="flex w-full items-center gap-md rounded px-md py-sm text-left font-medium text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-primary"
          onClick={logout}
          type="button"
        >
          <Icon name="logout" />
          <span className="font-label-md text-label-md">Cerrar sesion</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-background text-on-surface selection:bg-primary/30">
      <div className="fixed left-0 top-0 z-50 hidden h-screen md:block">{sidebar}</div>

      {mobileSidebarOpen ? (
        <div className="fixed inset-0 z-[70] md:hidden">
          <button className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} type="button" />
          <div className="relative h-full">{sidebar}</div>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 ml-0 flex h-16 w-full items-center justify-between border-b border-outline-variant/10 bg-surface/70 px-side-margin backdrop-blur-md md:ml-64 md:max-w-[calc(100%-16rem)]">
        <div className="flex min-w-0 items-center gap-sm">
          <button className="grid h-9 w-9 place-items-center rounded-full border border-outline-variant/20 bg-surface-container-high/70 text-primary md:hidden" onClick={() => setMobileSidebarOpen(true)} type="button">
            <Icon name="panel_left" />
          </button>
          <h1 className="truncate font-headline-sm text-headline-sm font-black text-primary">
            {title}
          </h1>
        </div>
        <div className="relative flex items-center gap-sm md:gap-md">
          <form className="hidden items-center rounded-full border border-outline-variant/20 bg-surface-container-high/50 px-md py-xs md:flex" onSubmit={submitSearch}>
            <Icon className="mr-xs text-sm text-on-surface-variant" name="search" />
            <input
              className="w-48 border-none bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar diagnosticos..."
              type="search"
              value={search}
            />
          </form>
          <button
            aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
            className="grid h-9 w-9 place-items-center rounded-full border border-outline-variant/20 bg-surface-container-high/70 text-on-surface-variant transition-all hover:border-primary/40 hover:text-primary"
            onClick={toggleTheme}
            title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
            type="button"
          >
            <Icon name={theme === "dark" ? "light_mode" : "dark_mode"} />
          </button>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-tertiary"
            onClick={() => setNotificationsOpen((open) => !open)}
            title="Notificaciones"
            type="button"
          >
            <Icon name="notifications" />
          </button>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-tertiary"
            onClick={() => router.push("/perfil")}
            title="Configuracion"
            type="button"
          >
            <Icon name="settings" />
          </button>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-primary/20 text-primary transition-transform hover:scale-105"
            onClick={() => router.push("/perfil")}
            title="Perfil"
            type="button"
          >
            <Icon className="text-sm" name="person" />
          </button>

          {notificationsOpen ? (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-outline-variant/20 bg-surface-container-low p-md shadow-2xl">
              <div className="mb-sm flex items-center gap-xs text-primary">
                <Icon name="notifications_active" />
                <h3 className="font-headline-sm text-headline-sm">Notificaciones</h3>
              </div>
              <div className="space-y-xs text-body-md text-on-surface-variant">
                <p className="rounded-lg bg-surface-container-high p-sm">Sistema listo para diagnosticos Cisco.</p>
                <p className="rounded-lg bg-surface-container-high p-sm">Tus consultas se guardan en historial y pueden marcarse como favoritas.</p>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      <main className="ml-0 min-h-[calc(100vh-4rem)] pb-32 md:ml-64 md:pb-lg">
        {children}
      </main>

      <nav className="fixed bottom-0 z-50 flex w-full items-center justify-around rounded-t-full border-t border-outline-variant/20 bg-surface-container/95 px-4 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.25)] backdrop-blur-lg md:hidden">
        {navItems.filter((item) => item.href !== "/favoritos").map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              className={`flex flex-col items-center justify-center ${
                active
                  ? "rounded-full bg-primary-container px-4 py-1 text-on-primary-container"
                  : "text-on-surface-variant hover:text-primary"
              }`}
              href={item.href}
              key={item.href}
            >
              <Icon name={item.href === "/comandos" ? "code" : item.icon} />
              <span className="font-label-md text-[10px]">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function NavLink({ active, item, onClick }: { active: boolean; item: typeof navItems[number]; onClick?: () => void }) {
  return (
    <Link
      className={`flex items-center gap-md rounded px-md py-sm transition-all ${
        active
          ? "border-r-4 border-primary bg-primary/10 font-bold text-primary"
          : "font-medium text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
      }`}
      href={item.href}
      onClick={onClick}
    >
      <Icon name={item.icon} />
      <span className="font-label-md text-label-md">{item.label}</span>
    </Link>
  );
}

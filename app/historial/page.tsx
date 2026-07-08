"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icon";
import { loadHistory } from "@/lib/history-store";
import type { HistoryItem } from "@/types";

const filters = ["Todos", "Routing", "Switching", "VLAN", "DHCP", "NAT", "Seguridad", "Wireless"];

const statusStyles: Record<HistoryItem["status"], string> = {
  Resuelto: "text-green-400 bg-green-400/10",
  Pendiente: "text-yellow-400 bg-yellow-400/10",
  Revisar: "text-error bg-error/10"
};

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");

  useEffect(() => {
    loadHistory().then(setItems);
  }, []);

  useEffect(() => {
    const searchFromHeader = new URLSearchParams(window.location.search).get("buscar");
    if (searchFromHeader) setQuery(searchFromHeader);
  }, []);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.problem.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery);
      const matchesFilter = filter === "Todos" || item.category.toLowerCase().includes(filter.toLowerCase());
      return matchesQuery && matchesFilter;
    });
  }, [filter, items, query]);

  return (
    <AppShell title="Historial de Consultas">
      <div className="p-side-margin pb-24">
        <div className="mb-lg md:hidden">
          <h2 className="mb-md font-headline-lg text-headline-lg text-on-surface">Historial</h2>
        </div>

        <section className="mb-xl space-y-md">
          <div className="flex max-w-2xl items-center rounded border border-outline-variant/20 bg-surface-container-low px-md py-xs transition-all focus-within:ring-2 focus-within:ring-tertiary">
            <Icon className="text-sm text-on-surface-variant" name="search" />
            <input
              className="ml-xs w-full border-none bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar en tu historial..."
              type="text"
              value={query}
            />
          </div>
          <div className="flex flex-wrap gap-xs overflow-x-auto pb-xs">
            {filters.map((currentFilter) => (
              <button
                className={`rounded-full px-md py-xs font-label-md text-label-md transition-colors ${
                  filter === currentFilter
                    ? "bg-primary text-on-primary"
                    : "border border-outline-variant/10 bg-surface-container-high text-on-surface-variant hover:text-primary"
                }`}
                key={currentFilter}
                onClick={() => setFilter(currentFilter)}
                type="button"
              >
                {currentFilter}
              </button>
            ))}
          </div>
        </section>

        {filteredItems.length ? (
          <div className="grid grid-cols-1 gap-grid-gutter lg:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => (
              <article
                className="glass-card group relative flex flex-col overflow-hidden rounded-xl p-lg transition-all hover:border-tertiary/40"
                key={item.id}
              >
                <div className="absolute right-0 top-0 p-md">
                  <span className="font-code-md text-code-md text-on-surface-variant/40">
                    NODE-{item.id.slice(0, 6).toUpperCase()}
                  </span>
                </div>
                <div className="mb-md flex items-center gap-xs">
                  <div className={`h-2 w-2 rounded-full ${item.status === "Revisar" ? "bg-error led-pulse" : item.status === "Pendiente" ? "bg-yellow-500" : "bg-green-500"}`} />
                  <span className={`rounded-full px-xs py-0.5 font-label-md text-label-md ${statusStyles[item.status]}`}>
                    {item.status.toUpperCase()}
                  </span>
                </div>
                <h3 className="mb-xs font-headline-sm text-headline-sm text-on-surface transition-colors group-hover:text-primary">
                  {item.title}
                </h3>
                <p className="mb-lg line-clamp-2 text-body-md text-on-surface-variant">
                  {item.problem}
                </p>
                <div className="mt-auto flex items-center justify-between gap-md">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                      Categoria
                    </span>
                    <span className="font-label-md text-label-md text-tertiary">{item.category}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                      Fecha
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant">
                      {new Date(item.created_at).toLocaleDateString("es-MX")}
                    </span>
                  </div>
                </div>
                <div className="mt-lg border-t border-outline-variant/10 pt-md">
                  <Link
                    className="block w-full rounded border border-primary/30 bg-primary/10 py-sm text-center font-label-md text-label-md text-primary transition-all hover:bg-primary hover:text-on-primary"
                    href={`/historial/${item.id}`}
                  >
                    Ver solucion
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="flex flex-col items-center justify-center py-xl text-center">
            <div className="relative mb-lg">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-outline-variant/20 bg-surface-container-high">
                <Icon className="text-6xl text-outline opacity-30" name="history_toggle_off" />
              </div>
              <div className="absolute inset-0 h-32 w-32 animate-ping rounded-full border border-primary/20" />
            </div>
            <h3 className="mb-xs font-headline-md text-headline-md text-on-surface">
              No hay consultas aun
            </h3>
            <p className="max-w-md text-body-lg text-on-surface-variant">
              Tu historial esta vacio. Comienza una nueva consulta para optimizar tu infraestructura de red con el agente experto.
            </p>
            <Link
              className="mt-xl flex items-center gap-xs rounded bg-primary px-xl py-md font-label-md text-label-md text-on-primary transition-transform hover:scale-105"
              href="/dashboard"
            >
              <Icon name="add" />
              Nueva consulta
            </Link>
          </section>
        )}
      </div>
    </AppShell>
  );
}






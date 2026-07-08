"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icon";
import { addManualFavorite, loadHistory, updateHistoryFavorite } from "@/lib/history-store";
import { exportSolutionPdf } from "@/lib/pdf-export";
import type { HistoryItem } from "@/types";

export default function FavoritesPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadHistory().then(setItems);
  }, []);

  const favorites = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return items
      .filter((item) => item.favorite)
      .filter((item) =>
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.problem.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
      );
  }, [items, query]);

  async function addFavorite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    if (problem.trim().length < 8) {
      setNotice("Escribe una consulta con mas contexto para guardarla como favorita.");
      return;
    }

    const newItem = await addManualFavorite(problem, title);
    setItems((currentItems) => [newItem, ...currentItems]);
    setTitle("");
    setProblem("");
    setNotice("Consulta agregada a favoritos.");
  }

  async function removeFavorite(id: string) {
    await updateHistoryFavorite(id, false);
    setItems((currentItems) => currentItems.map((item) => item.id === id ? { ...item, favorite: false } : item));
    setNotice("Consulta removida de favoritos.");
  }

  return (
    <AppShell title="Favoritos">
      <div className="mx-auto max-w-6xl space-y-lg px-side-margin py-lg pb-32">
        <section className="grid gap-lg lg:grid-cols-[1fr_360px]">
          <div className="space-y-sm">
            <div className="flex items-center gap-sm text-tertiary">
              <Icon className="text-2xl" fill name="star" />
              <span className="font-label-md text-label-md uppercase tracking-widest">Centro de seguimiento</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Consultas favoritas
            </h2>
            <p className="max-w-2xl text-body-lg text-on-surface-variant">
              Guarda procedimientos importantes, consultas pendientes o soluciones que quieras tener a la mano para tus practicas de redes Cisco.
            </p>
          </div>

          <form className="glass-panel space-y-sm rounded-xl p-md" onSubmit={addFavorite}>
            <h3 className="flex items-center gap-xs font-headline-sm text-headline-sm text-primary">
              <Icon name="add_box" />
              Agregar consulta
            </h3>
            <input
              className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-sm py-xs text-body-md text-on-surface outline-none focus:border-tertiary"
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Titulo opcional"
              type="text"
              value={title}
            />
            <textarea
              className="min-h-28 w-full resize-none rounded-lg border border-outline-variant/30 bg-surface-container-lowest px-sm py-xs text-body-md text-on-surface outline-none focus:border-tertiary"
              onChange={(event) => setProblem(event.target.value)}
              placeholder="Describe la consulta o problema que quieres guardar..."
              value={problem}
            />
            <button className="flex w-full items-center justify-center gap-xs rounded-lg bg-primary-container px-md py-sm font-label-md text-label-md text-on-primary-container hover:brightness-110" type="submit">
              <Icon name="star" />
              Guardar favorito
            </button>
          </form>
        </section>

        {notice ? (
          <p className="rounded-lg border border-tertiary/20 bg-tertiary/10 px-sm py-xs text-body-md text-tertiary">
            {notice}
          </p>
        ) : null}

        <section className="flex max-w-xl items-center rounded-xl border border-outline-variant/20 bg-surface-container-low px-md py-xs transition-all focus-within:ring-2 focus-within:ring-tertiary">
          <Icon className="text-sm text-on-surface-variant" name="search" />
          <input
            className="ml-xs w-full border-none bg-transparent text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar favoritos..."
            type="text"
            value={query}
          />
        </section>

        {favorites.length ? (
          <section className="grid grid-cols-1 gap-grid-gutter lg:grid-cols-2 xl:grid-cols-3">
            {favorites.map((item) => (
              <article className="glass-card flex min-h-72 flex-col overflow-hidden rounded-xl p-lg transition-all hover:border-primary/40" key={item.id}>
                <div className="mb-md flex items-start justify-between gap-md">
                  <div className="grid h-11 w-11 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                    <Icon fill name="star" />
                  </div>
                  <span className="rounded-full border border-tertiary/20 bg-tertiary/10 px-sm py-1 font-label-md text-label-md text-tertiary">
                    {item.severity}
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-xs line-clamp-2 text-body-md text-on-surface-variant">
                  {item.problem}
                </p>
                <div className="mt-md flex flex-wrap gap-xs">
                  <span className="rounded-full bg-surface-container-high px-sm py-1 font-label-md text-label-md text-on-surface-variant">
                    {item.category}
                  </span>
                  <span className="rounded-full bg-surface-container-high px-sm py-1 font-label-md text-label-md text-on-surface-variant">
                    {new Date(item.created_at).toLocaleDateString("es-MX")}
                  </span>
                </div>
                <div className="mt-auto grid grid-cols-3 gap-xs border-t border-outline-variant/10 pt-md">
                  <Link className="rounded-lg border border-primary/30 bg-primary/10 px-sm py-xs text-center font-label-md text-label-md text-primary hover:bg-primary hover:text-on-primary" href={`/historial/${item.id}`}>
                    Ver
                  </Link>
                  <button className="rounded-lg border border-outline-variant/30 px-sm py-xs font-label-md text-label-md text-on-surface-variant hover:text-primary" onClick={() => exportSolutionPdf({ problem: item.problem, solution: item.solution })} type="button">
                    PDF
                  </button>
                  <button className="rounded-lg border border-outline-variant/30 px-sm py-xs font-label-md text-label-md text-on-surface-variant hover:text-error" onClick={() => removeFavorite(item.id)} type="button">
                    Quitar
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="glass-card flex flex-col items-center justify-center rounded-xl px-lg py-xl text-center">
            <div className="mb-lg grid h-28 w-28 place-items-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
              <Icon className="text-5xl" name="bookmark_check" />
            </div>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Aun no tienes favoritos
            </h3>
            <p className="mt-xs max-w-xl text-body-lg text-on-surface-variant">
              Marca una solucion con la estrella o agrega una consulta manual desde esta pantalla para darle seguimiento.
            </p>
            <Link className="mt-lg inline-flex items-center gap-xs rounded-lg bg-primary px-lg py-sm font-label-md text-label-md text-on-primary" href="/dashboard">
              <Icon name="add" />
              Nueva consulta
            </Link>
          </section>
        )}
      </div>
    </AppShell>
  );
}

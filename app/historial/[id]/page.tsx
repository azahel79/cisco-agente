"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icon";
import { SolutionPanel } from "@/components/solution-panel";
import { loadHistory, updateHistoryFavorite } from "@/lib/history-store";
import { exportSolutionPdf } from "@/lib/pdf-export";
import type { HistoryItem } from "@/types";

export default function HistoryDetailPage() {
  const params = useParams<{ id: string }>();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadHistory().then(setItems);
  }, []);

  const item = useMemo(
    () => items.find((historyItem) => historyItem.id === params.id),
    [items, params.id]
  );

  async function toggleFavorite(id: string, favorite: boolean) {
    await updateHistoryFavorite(id, favorite);
    setItems((currentItems) => currentItems.map((historyItem) => historyItem.id === id ? { ...historyItem, favorite } : historyItem));
    setNotice(favorite ? "Consulta agregada a favoritos." : "Consulta removida de favoritos.");
  }

  return (
    <AppShell title="Detalle de consulta">
      <div className="mx-auto max-w-5xl space-y-lg px-side-margin py-lg">
        {!item ? (
          <section className="glass-card rounded-xl p-lg text-center">
            <Icon className="mx-auto mb-md text-5xl text-tertiary" name="manage_search" />
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Consulta no encontrada
            </h2>
            <p className="mt-xs text-body-md text-on-surface-variant">
              Puede que este registro exista solo en otra sesion o haya sido eliminado.
            </p>
            <Link className="mt-lg inline-flex rounded bg-primary px-lg py-sm text-on-primary" href="/historial">
              Volver al historial
            </Link>
          </section>
        ) : (
          <>
            <section className="glass-card rounded-xl p-lg">
              <div className="mb-md flex flex-wrap items-center justify-between gap-md">
                <div>
                  <p className="font-label-md text-label-md uppercase tracking-widest text-tertiary">
                    Problema original
                  </p>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface">
                    {item.title}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-xs">
                  <Link className="rounded border border-outline-variant/30 px-md py-sm text-on-surface-variant hover:text-primary" href="/dashboard">
                    Continuar consulta
                  </Link>
                  <button className="rounded border border-outline-variant/30 px-md py-sm text-on-surface-variant hover:text-primary" onClick={() => toggleFavorite(item.id, !item.favorite)} type="button">
                    {item.favorite ? "Quitar favorito" : "Agregar favorito"}
                  </button>
                  <button className="rounded bg-primary px-md py-sm text-on-primary" onClick={() => exportSolutionPdf({ problem: item.problem, solution: item.solution })} type="button">
                    Exportar PDF
                  </button>
                </div>
              </div>
              <p className="rounded-lg border border-outline-variant/20 bg-surface-container-lowest/60 p-md text-body-lg text-on-surface-variant">
                {item.problem}
              </p>
            </section>

            {notice ? (
              <p className="rounded-lg border border-tertiary/20 bg-tertiary/10 px-sm py-xs text-body-md text-tertiary">
                {notice}
              </p>
            ) : null}

            <SolutionPanel historyItemId={item.id} initialFavorite={item.favorite} problem={item.problem} solution={item.solution} />

            <section className="glass-card rounded-xl p-lg">
              <h3 className="mb-md flex items-center gap-xs font-headline-sm text-headline-sm text-primary">
                <Icon name="edit_note" />
                Notas del usuario
              </h3>
              <textarea
                className="min-h-32 w-full rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-md text-on-surface outline-none transition-all focus:border-tertiary focus:ring-1 focus:ring-tertiary"
                placeholder="Agrega notas de laboratorio, topologia o resultado de pruebas..."
              />
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

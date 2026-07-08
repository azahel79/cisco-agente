"use client";

import { useEffect, useState } from "react";
import type { AgentSolution } from "@/types";
import { Icon } from "@/components/icon";
import { Terminal } from "@/components/terminal";
import { exportSolutionPdf } from "@/lib/pdf-export";
import { updateHistoryFavorite } from "@/lib/history-store";

type SolutionPanelProps = {
  historyItemId?: string;
  initialFavorite?: boolean;
  problem?: string;
  solution: AgentSolution;
};

const severityColor: Record<AgentSolution["severity"], string> = {
  Informativo: "text-tertiary border-tertiary/40 bg-tertiary/10",
  Bajo: "text-green-400 border-green-400/40 bg-green-400/10",
  Medio: "text-yellow-300 border-yellow-300/40 bg-yellow-300/10",
  Alto: "text-orange-300 border-orange-300/40 bg-orange-300/10",
  Critico: "text-error border-error/40 bg-error/10"
};

export function SolutionPanel({ historyItemId, initialFavorite = false, problem, solution }: SolutionPanelProps) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setFavorite(initialFavorite);
  }, [initialFavorite]);

  async function toggleFavorite() {
    if (!historyItemId) {
      setNotice("La consulta se guardara en historial antes de poder marcarla como favorita.");
      return;
    }

    const nextFavorite = !favorite;
    setFavorite(nextFavorite);
    await updateHistoryFavorite(historyItemId, nextFavorite);
    setNotice(nextFavorite ? "Solucion agregada a favoritos." : "Solucion removida de favoritos.");
  }

  function exportPdf() {
    exportSolutionPdf({ problem, solution });
    setNotice("PDF generado y descargado.");
  }

  return (
    <section className="space-y-md animate-in fade-in">
      <div className="flex flex-wrap items-center justify-between gap-sm border-b border-outline-variant/10 pb-xs">
        <h3 className="flex items-center gap-sm font-headline-sm text-headline-sm text-on-surface">
          <Icon className="text-tertiary" name="analytics" />
          Analisis de diagnostico
        </h3>
        <div className="flex items-center gap-xs">
          <span className={`rounded-full border px-sm py-1 font-label-md text-label-md ${severityColor[solution.severity]}`}>
            {solution.severity}
          </span>
          <button
            className={`grid h-9 w-9 place-items-center rounded-full border border-outline-variant/20 transition-colors ${favorite ? "bg-primary/15 text-primary" : "text-on-surface-variant hover:text-primary"}`}
            onClick={toggleFavorite}
            title={favorite ? "Quitar de favoritos" : "Agregar a favoritos"}
            type="button"
          >
            <Icon className="text-sm" fill={favorite} name="star" />
          </button>
          <button
            className="grid h-9 w-9 place-items-center rounded-full border border-outline-variant/20 text-on-surface-variant transition-colors hover:text-primary"
            onClick={exportPdf}
            title="Exportar PDF"
            type="button"
          >
            <Icon className="text-sm" name="picture_as_pdf" />
          </button>
        </div>
      </div>

      {notice ? (
        <p className="rounded-lg border border-tertiary/20 bg-tertiary/10 px-sm py-xs text-body-md text-tertiary">
          {notice}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-lg md:grid-cols-12">
        <div className="space-y-md md:col-span-7">
          <InfoCard border="border-tertiary" icon="manage_search" title="Diagnostico probable" tone="text-tertiary">
            <p className="text-body-md leading-relaxed text-on-surface">
              {solution.probableDiagnosis}
            </p>
          </InfoCard>

          <InfoCard border="border-primary/70" icon="analytics" title="Causa posible" tone="text-primary">
            <p className="text-body-md leading-relaxed text-on-surface-variant">
              {solution.possibleCause}
            </p>
          </InfoCard>

          {solution.immediateActions?.length ? (
            <ListCard
              border="border-error/70"
              icon="verified"
              iconTone="text-error"
              items={solution.immediateActions}
              title="Acciones inmediatas"
              tone="text-error"
            />
          ) : null}

          <ListCard
            border="border-secondary/70"
            icon="check_circle"
            iconTone="text-primary"
            items={solution.recommendedSteps}
            title="Plan de troubleshooting"
            tone="text-secondary"
          />

          {solution.verificationSteps?.length ? (
            <ListCard
              border="border-tertiary/70"
              icon="search"
              iconTone="text-tertiary"
              items={solution.verificationSteps}
              title="Verificacion inicial"
              tone="text-tertiary"
            />
          ) : null}

          {solution.correctionSteps?.length ? (
            <ListCard
              border="border-primary/70"
              icon="settings_suggest"
              iconTone="text-primary"
              items={solution.correctionSteps}
              title="Correccion sugerida"
              tone="text-primary"
            />
          ) : null}

          <ListCard
            border="border-tertiary/70"
            icon="verified"
            iconTone="text-tertiary"
            items={solution.validation}
            title="Validacion final"
            tone="text-tertiary"
          />

          {solution.risks?.length ? (
            <ListCard
              border="border-yellow-300/70"
              icon="security"
              iconTone="text-yellow-300"
              items={solution.risks}
              title="Riesgos y cuidados"
              tone="text-yellow-300"
            />
          ) : null}

          {solution.notes ? (
            <InfoCard border="border-outline-variant/70" icon="edit_note" title="Notas del ingeniero" tone="text-on-surface">
              <p className="text-body-md leading-relaxed text-on-surface-variant">
                {solution.notes}
              </p>
            </InfoCard>
          ) : null}
        </div>

        <div className="flex h-full flex-col md:col-span-5">
          <Terminal commands={solution.commands} onSave={exportPdf} />
        </div>
      </div>
    </section>
  );
}

function InfoCard({
  border,
  children,
  icon,
  title,
  tone
}: {
  border: string;
  children: React.ReactNode;
  icon: string;
  title: string;
  tone: string;
}) {
  return (
    <div className={`glass-card rounded-xl border-t-2 ${border} p-md`}>
      <h4 className={`mb-xs flex items-center gap-xs font-label-md text-label-md uppercase tracking-wider ${tone}`}>
        <Icon className="text-base" name={icon} />
        {title}
      </h4>
      {children}
    </div>
  );
}

function ListCard({
  border,
  icon,
  iconTone,
  items,
  title,
  tone
}: {
  border: string;
  icon: string;
  iconTone: string;
  items: string[];
  title: string;
  tone: string;
}) {
  return (
    <div className={`glass-card rounded-xl border-t-2 ${border} p-md`}>
      <h4 className={`mb-xs flex items-center gap-xs font-label-md text-label-md uppercase tracking-wider ${tone}`}>
        <Icon className="text-base" name={icon} />
        {title}
      </h4>
      <ul className="space-y-sm text-body-md text-on-surface-variant">
        {items.map((item) => (
          <li className="flex items-start gap-xs" key={item}>
            <Icon className={`mt-1 text-sm ${iconTone}`} name="check_circle" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icon";
import { SolutionPanel } from "@/components/solution-panel";
import { addHistoryItem } from "@/lib/history-store";
import { quickProblems } from "@/lib/sample-data";
import type { AgentSolution } from "@/types";

export default function DashboardPage() {
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState<AgentSolution | null>(null);
  const [currentHistoryId, setCurrentHistoryId] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const trimmedLength = problem.trim().length;
  const inputState = trimmedLength >= 80 ? "Contexto fuerte" : trimmedLength >= 25 ? "Listo para analizar" : "Agrega mas contexto";

  async function analyzeProblem() {
    setNotice("");

    if (problem.trim().length < 8) {
      setNotice("Describe el problema con mas detalle para generar una solucion util.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem })
      });
      const data = (await response.json()) as { solution?: AgentSolution; error?: string };

      if (!response.ok || !data.solution) {
        setNotice(data.error || "No se pudo analizar la consulta. Revisa tu API key e intenta de nuevo.");
        return;
      }

      setSolution(data.solution);
      const savedItem = await addHistoryItem(problem, data.solution);
      setCurrentHistoryId(savedItem.id);
      setNotice("Consulta analizada y guardada en tu historial.");
    } catch {
      setNotice("Hubo un problema al contactar el agente. Revisa tu conexion o tu API key.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Agente de Soporte Cisco">
      <div className="mx-auto max-w-5xl space-y-lg px-side-margin py-lg">
        <section className="space-y-xs">
          <div className="flex items-center gap-sm">
            <div className="h-2 w-2 rounded-full bg-tertiary led-pulse" />
            <span className="font-label-md text-label-md uppercase tracking-widest text-tertiary">
              Sistema en linea
            </span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Describe tu problema de red
          </h2>
          <p className="max-w-2xl text-body-lg text-on-surface-variant">
            Recibe diagnostico instantaneo, comandos optimizados y pasos de solucion para infraestructuras Cisco criticas.
          </p>
        </section>

        <section className="glass-card relative overflow-hidden rounded-xl shadow-2xl">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-tertiary/70 to-transparent" />
          <div className="flex flex-wrap items-center justify-between gap-md border-b border-outline-variant/10 bg-surface-container-lowest/35 px-md py-sm">
            <div className="flex items-center gap-sm">
              <div className="grid h-10 w-10 place-items-center rounded-lg border border-tertiary/30 bg-tertiary/10 text-tertiary">
                <Icon className="text-xl" name="terminal" />
              </div>
              <div>
                <p className="font-label-md text-label-md uppercase tracking-widest text-tertiary">
                  Nueva consulta tecnica
                </p>
                <p className="text-[12px] text-on-surface-variant">
                  Describe sintomas, topologia, comandos vistos y cambios recientes.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-xs rounded-full border border-outline-variant/20 bg-surface-container-lowest px-sm py-1 font-code-md text-[11px] text-on-surface-variant">
              <span className="h-2 w-2 rounded-full bg-tertiary shadow-[0_0_8px_#06B6D4]" />
              CSR-1000V-AGENT
            </div>
          </div>

          <div className="p-md">
            <div className="relative rounded-xl border border-outline-variant/30 bg-surface-container-lowest/80 transition-all focus-within:border-tertiary focus-within:shadow-[0_0_0_1px_rgba(6,182,212,0.35),0_0_30px_rgba(6,182,212,0.08)]">
              <div className="flex items-center justify-between border-b border-outline-variant/10 px-md py-xs">
                <div className="flex items-center gap-xs font-code-md text-[11px] text-tertiary">
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  BUFFER_ENTRADA.LISTO
                </div>
                <div className="font-code-md text-[11px] text-on-surface-variant/70">
                  {trimmedLength} caracteres · {inputState}
                </div>
              </div>

              <textarea
                className="min-h-44 w-full resize-none rounded-b-xl border-0 bg-transparent p-md pr-lg font-body-md text-body-lg text-on-surface placeholder:text-on-surface-variant/45 focus:outline-none focus:ring-0"
                disabled={loading}
                onChange={(event) => setProblem(event.target.value)}
                placeholder="Ejemplo: Tengo un router Cisco ISR conectado a un switch Catalyst. La interfaz Gi0/1 aparece administratively down, la VLAN 10 no recibe DHCP y no hay salida a internet..."
                rows={7}
                value={problem}
              />

              <div className="pointer-events-none absolute bottom-3 right-3 rounded border border-outline-variant/20 bg-surface-container-lowest/80 px-xs py-1 font-code-md text-[10px] text-on-surface-variant/50">
                IOS / Switching / Routing
              </div>
            </div>

            <div className="mt-md flex flex-wrap gap-xs">
              {quickProblems.map((quickProblem) => (
                <button
                  className="rounded-full border border-outline-variant/20 bg-surface-container-high/30 px-sm py-1.5 font-label-md text-label-md text-on-surface-variant transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary disabled:opacity-50"
                  disabled={loading}
                  key={quickProblem}
                  onClick={() => setProblem(quickProblem)}
                  type="button"
                >
                  {quickProblem}
                </button>
              ))}
            </div>

            <div className="mt-md flex flex-wrap items-center justify-between gap-md border-t border-outline-variant/10 pt-md">
              <div className="flex flex-wrap items-center gap-sm text-[12px] text-on-surface-variant">
                <span className="rounded-full bg-surface-container-high px-sm py-1">Incluye interfaz</span>
                <span className="rounded-full bg-surface-container-high px-sm py-1">Incluye protocolo</span>
                <span className="rounded-full bg-surface-container-high px-sm py-1">Incluye salida CLI</span>
              </div>
              <div className="flex items-center gap-sm">
                <button
                  className="rounded px-lg py-sm font-label-md text-label-md text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-error disabled:opacity-50"
                  disabled={loading}
                  onClick={() => {
                    setProblem("");
                    setNotice("");
                    setSolution(null);
                    setCurrentHistoryId(undefined);
                  }}
                  type="button"
                >
                  Limpiar
                </button>
                <button
                  className="flex items-center gap-xs rounded bg-primary-container px-xl py-sm font-label-md text-label-md font-bold text-on-primary-container shadow-lg shadow-primary/20 transition-all hover:brightness-110 active:scale-95 disabled:opacity-60"
                  disabled={loading}
                  onClick={analyzeProblem}
                  type="button"
                >
                  {loading ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Icon className="text-sm" name="send" />
                  )}
                  <span>{loading ? "Analizando..." : "Analizar problema"}</span>
                </button>
              </div>
            </div>
          </div>

          {notice ? (
            <p className="mx-md mb-md rounded-lg border border-tertiary/20 bg-tertiary/10 px-sm py-xs text-body-md text-tertiary">
              {notice}
            </p>
          ) : null}
        </section>

        {loading ? <LoadingDiagnosis /> : solution ? <SolutionPanel historyItemId={currentHistoryId} problem={problem} solution={solution} /> : <EmptyDiagnosis />}
      </div>
    </AppShell>
  );
}

function LoadingDiagnosis() {
  return (
    <section className="glass-card relative overflow-hidden rounded-xl border border-tertiary/20 p-xl text-center shadow-glow">
      <div className="absolute inset-0 bg-gradient-to-r from-tertiary/5 via-primary/5 to-transparent" />
      <div className="relative mx-auto mb-md h-20 w-20">
        <div className="absolute inset-0 rounded-full border-2 border-tertiary/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-tertiary border-r-primary" />
        <div className="absolute inset-3 grid place-items-center rounded-full bg-surface-container-lowest text-tertiary">
          <Icon className="text-2xl" name="analytics" />
        </div>
      </div>
      <div className="relative space-y-xs">
        <h3 className="font-headline-sm text-headline-sm text-on-surface">
          Analizando configuracion de red...
        </h3>
        <p className="mx-auto max-w-xl text-body-md text-on-surface-variant">
          El agente esta revisando el problema, preparando diagnostico y seleccionando comandos Cisco recomendados.
        </p>
        <div className="mx-auto mt-md flex max-w-sm items-center gap-xs rounded-full border border-outline-variant/20 bg-surface-container-lowest/70 px-md py-xs font-code-md text-[11px] text-tertiary">
          <span className="h-2 w-2 animate-pulse rounded-full bg-tertiary shadow-[0_0_8px_#06B6D4]" />
          ANALISIS_CLI_ACTIVO
        </div>
      </div>
    </section>
  );
}

function EmptyDiagnosis() {
  return (
    <section className="glass-card rounded-xl border border-outline-variant/20 p-xl text-center">
      <div className="mx-auto mb-md grid h-16 w-16 place-items-center rounded-xl border border-tertiary/30 bg-tertiary/10 text-tertiary">
        <Icon className="text-3xl" name="analytics" />
      </div>
      <h3 className="font-headline-sm text-headline-sm text-on-surface">
        Sin diagnostico todavia
      </h3>
      <p className="mx-auto mt-xs max-w-xl text-body-md text-on-surface-variant">
        Escribe un problema real de red Cisco y el agente generara el diagnostico, los pasos y los comandos sugeridos.
      </p>
    </section>
  );
}







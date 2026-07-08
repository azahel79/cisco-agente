"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icon";
import { commandLibrary } from "@/lib/sample-data";
import { exportCommandsPdf } from "@/lib/pdf-export";

const categories = ["Todos", "Interfaces", "VLAN", "OSPF", "BGP", "NAT", "Troubleshooting", "Seguridad"];

export default function CommandsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");

  const commands = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return commandLibrary.filter((command) => {
      const matchesQuery =
        command.command.toLowerCase().includes(normalizedQuery) ||
        command.description.toLowerCase().includes(normalizedQuery) ||
        command.category.toLowerCase().includes(normalizedQuery);
      const matchesCategory =
        category === "Todos" ||
        command.category.toLowerCase().includes(category.replace("s", "").toLowerCase()) ||
        command.command.toLowerCase().includes(category.replace("s", "").toLowerCase());
      return matchesQuery && matchesCategory;
    });
  }, [category, query]);

  return (
    <AppShell title="Comandos Cisco frecuentes">
      <div className="p-lg pb-32">
        <div className="mb-lg flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <nav className="mb-2 flex text-[10px] font-bold uppercase tracking-widest text-tertiary">
              <span>Documentacion</span>
              <span className="mx-2">/</span>
              <span className="text-on-surface-variant">Referencia CLI</span>
            </nav>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Comandos Cisco frecuentes
            </h2>
          </div>
          <button className="flex items-center gap-2 rounded-xl bg-primary-container px-4 py-2 font-label-md text-on-primary-container transition-opacity hover:opacity-90" onClick={() => exportCommandsPdf(commands)} type="button">
            <Icon className="text-sm" name="download" />
            <span>Guia PDF</span>
          </button>
        </div>

        <div className="mb-lg max-w-xl">
          <div className="group relative">
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" name="search" />
            <input
              className="w-full rounded-xl border border-outline-variant/20 bg-surface-container-lowest py-2 pl-10 pr-4 text-body-md text-on-surface outline-none transition-all focus:ring-2 focus:ring-tertiary"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar comandos (ej. configuracion vlan)"
              type="text"
              value={query}
            />
          </div>
        </div>

        <div className="mb-lg flex gap-2 overflow-x-auto pb-4">
          {categories.map((currentCategory) => (
            <button
              className={`whitespace-nowrap rounded-full border px-5 py-2 font-label-md transition-all active:scale-95 ${
                category === currentCategory
                  ? "border-primary/30 bg-primary/20 text-primary"
                  : "border-outline-variant/20 bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
              }`}
              key={currentCategory}
              onClick={() => setCategory(currentCategory)}
              type="button"
            >
              {currentCategory}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-lg xl:grid-cols-2">
          {commands.map((command, index) => (
            <article
              className="glass-panel group flex flex-col overflow-hidden rounded-xl transition-colors hover:border-tertiary/40"
              key={command.id}
            >
              <div className={`flex items-start justify-between border-b border-outline-variant/10 p-md ${index % 2 ? "bg-gradient-to-r from-primary/5 to-transparent" : "bg-gradient-to-r from-tertiary/5 to-transparent"}`}>
                <div>
                  <span className={`mb-2 inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${index % 2 ? "border-primary/20 bg-primary/10 text-primary" : "border-tertiary/20 bg-tertiary/10 text-tertiary"}`}>
                    {command.category}
                  </span>
                  <h3 className={`font-code-md text-lg ${index % 2 ? "text-primary" : "text-tertiary"}`}>
                    {command.command}
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-outline">NODE_ID: {command.id.toUpperCase()}</span>
              </div>
              <div className="flex-1 p-md">
                <p className="mb-4 text-body-md text-on-surface-variant">
                  {command.description}
                </p>
                <div className="relative rounded-lg bg-surface-container-lowest p-4 font-code-md">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] text-outline">Salida de terminal</span>
                    <button
                      className="text-sm text-outline hover:text-tertiary"
                      onClick={() => navigator.clipboard?.writeText(command.example)}
                      type="button"
                    >
                      <Icon className="text-sm" name="content_copy" />
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap text-xs leading-relaxed text-tertiary-fixed">
                    {command.example}
                  </pre>
                </div>
              </div>
              <div className="flex gap-4 bg-surface-container-high/50 px-md py-xs text-[10px] font-bold text-outline">
                <span>NIVEL: {command.level}</span>
                <span>CONTEXTO: {command.context}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}






"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";

type TerminalProps = {
  commands: string[];
  onSave?: () => void;
  title?: string;
};

export function Terminal({ commands, onSave, title = "SCRIPT_RECUPERACION_IOS" }: TerminalProps) {
  const [copied, setCopied] = useState(false);

  async function copyCommands() {
    await navigator.clipboard?.writeText(commands.join("\n"));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="terminal-block flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant/20 shadow-2xl">
      <div className="flex items-center justify-between bg-surface-container-highest px-md py-xs">
        <span className="font-code-md text-[11px] text-on-surface-variant">{title}</span>
        <div className="flex gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-error/60" />
          <div className="h-2.5 w-2.5 rounded-full bg-tertiary/60" />
          <div className="h-2.5 w-2.5 rounded-full bg-primary/60" />
        </div>
      </div>
      <div className="flex-1 space-y-base overflow-auto p-md font-code-md text-code-md text-tertiary">
        <p className="text-on-surface-variant/50"># Secuencia recomendada</p>
        {commands.map((command, index) => (
          <CommandLine command={command} key={`${command}-${index}`} />
        ))}
      </div>
      <div className="flex justify-end gap-sm border-t border-outline-variant/10 bg-surface-container-high p-xs">
        <button
          className="flex items-center gap-xs text-[11px] font-bold text-on-surface-variant transition-colors hover:text-tertiary"
          onClick={copyCommands}
          type="button"
        >
          <Icon className="text-sm" name={copied ? "check_circle" : "content_copy"} />
          {copied ? "COPIADO" : "COPIAR COMANDOS"}
        </button>
        <button
          className="flex items-center gap-xs text-[11px] font-bold text-on-surface-variant transition-colors hover:text-tertiary disabled:opacity-50"
          disabled={!onSave}
          onClick={onSave}
          type="button"
        >
          <Icon className="text-sm" name="save" />
          GUARDAR PDF
        </button>
      </div>
    </div>
  );
}

function CommandLine({ command }: { command: string }) {
  if (command.trim().startsWith("#")) {
    return <p className="text-on-surface-variant/50">{command}</p>;
  }

  const match = command.match(/^([^\s]+[#>]?)\s(.+)$/);
  if (!match) {
    return <p>{command}</p>;
  }

  return (
    <p>
      <span className="text-on-surface">{match[1]}</span>{" "}
      <span>{match[2]}</span>
    </p>
  );
}

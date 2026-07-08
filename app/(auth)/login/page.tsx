"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Icon } from "@/components/icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      router.push("/dashboard");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-stretch selection:bg-primary/30">
      <div className="absolute right-4 top-4 z-[60]">
        <ThemeToggle />
      </div>
      <header className="absolute left-0 top-0 z-50 flex w-full items-center justify-between p-md md:hidden">
        <div className="flex items-center gap-xs">
          <Icon className="text-primary" fill name="terminal" />
          <span className="font-headline-sm text-headline-sm tracking-tight text-primary">
            CISCO AGENT
          </span>
        </div>
      </header>

      <main className="relative flex w-full flex-col justify-center overflow-hidden px-side-margin py-xl md:w-1/2 lg:w-[45%] lg:px-xl">
        <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-[100px]" />
        <div className="pointer-events-none absolute -right-24 bottom-24 h-48 w-48 rounded-full bg-tertiary/10 blur-[80px]" />

        <div className="z-10 mx-auto w-full max-w-md">
          <div className="mb-xl hidden items-center gap-xs md:flex">
            <Icon className="text-3xl text-primary" fill name="terminal" />
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm leading-none tracking-tight text-primary">
                Cisco Support Agent
              </span>
              <span className="font-label-md text-label-md text-on-surface-variant/60">
                Ingenieria de redes
              </span>
            </div>
          </div>

          <div className="mb-lg space-y-sm">
            <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface">
              Inicia sesion en tu asistente de redes
            </h1>
            <p className="max-w-[90%] font-body-md text-body-md text-on-surface-variant">
              Diagnostico, comandos y soluciones para redes Cisco en segundos.
            </p>
          </div>

          <form className="space-y-md" onSubmit={handleLogin}>
            <div className="space-y-xs">
              <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="email">
                Correo electronico
              </label>
              <div className="group relative">
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-outline transition-colors group-focus-within:text-tertiary" name="mail" />
                <input
                  className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-lowest py-3 pl-11 pr-4 font-body-md text-body-md text-on-surface transition-all focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/50"
                  id="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nombre@empresa.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </div>

            <div className="space-y-xs">
              <div className="flex items-center justify-between">
                <label className="font-label-md text-label-md text-on-surface-variant" htmlFor="password">
                  Contrasena
                </label>
                <span className="font-label-md text-label-md text-tertiary">
                  Recuperar acceso
                </span>
              </div>
              <div className="group relative">
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-outline transition-colors group-focus-within:text-tertiary" name="lock" />
                <input
                  className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-lowest py-3 pl-11 pr-10 font-body-md text-body-md text-on-surface transition-all focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/50"
                  id="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="********"
                  required
                  type="password"
                  value={password}
                />
                <Icon className="absolute right-3 top-1/2 -translate-y-1/2 text-[20px] text-outline" name="visibility" />
              </div>
            </div>

            {message ? (
              <p className="rounded-lg border border-error/30 bg-error/10 px-sm py-xs text-body-md text-error">
                {message}
              </p>
            ) : null}

            <button
              className="flex w-full items-center justify-center gap-xs rounded-xl bg-primary-container py-4 font-headline-sm text-headline-sm text-on-primary-container shadow-lg shadow-primary/20 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              disabled={loading}
              type="submit"
            >
              <span>{loading ? "Validando..." : "Iniciar sesion"}</span>
              <Icon className="text-[18px]" name="login" />
            </button>
          </form>

          <div className="mt-xl text-center">
            <p className="font-body-md text-body-md text-on-surface-variant">
              No tienes cuenta?{" "}
              <Link className="font-semibold text-primary hover:underline" href="/register">
                Crear cuenta
              </Link>
            </p>
          </div>
        </div>
      </main>

      <aside className="relative hidden flex-1 items-center justify-center overflow-hidden border-l border-outline-variant/10 bg-surface-container-low md:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-surface-container-lowest via-surface to-background" />
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "radial-gradient(circle, #06B6D4 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
        <div className="scan-line opacity-60" />

        <div className="glass-panel absolute right-16 top-11 z-20 rotate-2 rounded-xl px-lg py-md shadow-glow transition-transform hover:rotate-0">
          <div className="flex items-center gap-sm">
            <div className="h-3 w-3 rounded-full bg-green-400 shadow-[0_0_12px_#22C55E]" />
            <span className="font-headline-sm text-headline-sm text-on-surface">CORE_SWITCH_A1: ACTIVO</span>
          </div>
        </div>

        <div className="glass-panel relative z-10 w-[88%] max-w-4xl rounded-xl p-xl shadow-glow">
          <div className="relative flex min-h-[560px] flex-col justify-between gap-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-sm">
                <Icon className="text-3xl text-tertiary" name="alternate_email" />
                <span className="font-code-md text-code-md uppercase tracking-[0.22em] text-tertiary">
                  Estado_Sistema_Activo
                </span>
              </div>
              <div className="rounded border border-tertiary/40 bg-tertiary/10 px-md py-sm">
                <span className="font-code-md text-[11px] text-tertiary">NODE_ID: CS-9941</span>
              </div>
            </div>

            <div className="relative flex flex-1 items-center justify-center py-lg">
              <svg className="pointer-events-none absolute h-72 w-[520px] opacity-35" viewBox="0 0 520 280">
                <path d="M60,140 L260,40 L460,140 L260,240 Z" fill="none" stroke="#06B6D4" strokeWidth="2" />
                <path d="M260,40 L260,240" fill="none" stroke="#A855F7" strokeDasharray="6 8" strokeWidth="2" />
                <circle cx="60" cy="140" fill="#06B6D4" r="5" />
                <circle cx="260" cy="40" fill="#06B6D4" r="5" />
                <circle cx="460" cy="140" fill="#06B6D4" r="5" />
                <circle cx="260" cy="240" fill="#06B6D4" r="5" />
              </svg>

              <div className="relative grid h-40 w-40 place-items-center rounded-xl border-2 border-tertiary/40 bg-surface-container/90 shadow-[0_0_34px_rgba(6,182,212,0.18)]">
                <div className="absolute h-28 w-28 rotate-[20deg] rounded-2xl border border-tertiary/20 bg-surface-container-high/70" />
                <div className="absolute right-6 top-1/2 h-3 w-3 rounded-full bg-tertiary shadow-[0_0_16px_#06B6D4]" />
                <Icon className="relative z-10 text-5xl text-tertiary" fill name="router" />
              </div>
            </div>

            <div className="rounded-lg bg-surface-container-lowest p-lg font-code-md text-code-md shadow-2xl">
              <div className="mb-md flex gap-xs opacity-70">
                <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <div className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
              </div>
              <div className="space-y-sm text-on-surface-variant">
                <div className="flex gap-xs"><span className="text-tertiary">#</span><span>show run | section rip</span></div>
                <div className="flex gap-xs"><span className="text-tertiary">#</span><span>router rip</span></div>
                <div className="flex gap-xs"><span className="text-tertiary">#</span><span className="text-green-400">version 2</span></div>
                <div className="flex gap-xs opacity-35"><span className="text-tertiary">#</span><span className="animate-pulse">|</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel absolute bottom-10 left-8 z-20 -rotate-2 rounded-xl p-md shadow-glow transition-transform hover:rotate-0">
          <div className="flex flex-col gap-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">Rendimiento</span>
            <span className="font-headline-md text-headline-md text-primary">1.42 Tbps</span>
          </div>
        </div>
      </aside>
    </div>
  );
}


















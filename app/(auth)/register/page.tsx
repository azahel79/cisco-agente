"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Icon } from "@/components/icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Las contrasenas no coinciden.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      router.push("/dashboard");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        },
        emailRedirectTo: `${window.location.origin}/dashboard`
      }
    });
    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Cuenta creada. Revisa tu correo si Supabase solicita confirmacion.");
  }

  return (
    <div className="flex min-h-screen items-stretch selection:bg-primary/30">
      <div className="absolute right-4 top-4 z-[60]">
        <ThemeToggle />
      </div>
      <main className="relative flex w-full flex-col justify-center overflow-hidden px-side-margin py-xl md:w-1/2 lg:w-[45%] lg:px-xl">
        <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-[100px]" />
        <div className="pointer-events-none absolute -right-24 bottom-24 h-48 w-48 rounded-full bg-tertiary/10 blur-[80px]" />

        <div className="z-10 mx-auto w-full max-w-md">
          <div className="mb-xl flex items-center gap-xs">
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
              Crea tu cuenta tecnica
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Guarda historial, soluciones favoritas y comandos usados en tus practicas.
            </p>
          </div>

          <form className="space-y-md" onSubmit={handleRegister}>
            <AuthInput icon="badge" label="Nombre completo" onChange={setFullName} placeholder="Azahel De Jesus" type="text" value={fullName} />
            <AuthInput icon="mail" label="Correo electronico" onChange={setEmail} placeholder="nombre@empresa.com" type="email" value={email} />
            <AuthInput icon="lock" label="Contrasena" onChange={setPassword} placeholder="********" type="password" value={password} />
            <AuthInput icon="verified_user" label="Confirmar contrasena" onChange={setConfirmPassword} placeholder="********" type="password" value={confirmPassword} />

            {message ? (
              <p className="rounded-lg border border-tertiary/30 bg-tertiary/10 px-sm py-xs text-body-md text-tertiary">
                {message}
              </p>
            ) : null}

            <button
              className="flex w-full items-center justify-center gap-xs rounded-xl bg-primary-container py-4 font-headline-sm text-headline-sm text-on-primary-container shadow-lg shadow-primary/20 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
              disabled={loading}
              type="submit"
            >
              <span>{loading ? "Creando..." : "Crear cuenta"}</span>
              <Icon className="text-[18px]" name="person_add" />
            </button>
          </form>

          <div className="mt-xl text-center">
            <p className="font-body-md text-body-md text-on-surface-variant">
              Ya tienes cuenta?{" "}
              <Link className="font-semibold text-primary hover:underline" href="/login">
                Iniciar sesion
              </Link>
            </p>
          </div>
        </div>
      </main>

      <aside className="relative hidden flex-1 items-center justify-center overflow-hidden border-l border-outline-variant/10 bg-surface-container-lowest md:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-surface-container-lowest to-surface-container-low opacity-90" />
        <div className="scan-line" />
        <div className="glass-panel relative z-10 w-full max-w-xl rounded-full p-xl shadow-glow">
          <div className="mb-lg flex items-center justify-between">
            <div className="flex items-center gap-xs">
              <Icon className="text-tertiary" name="hub" />
              <span className="font-code-md text-code-md uppercase tracking-widest text-tertiary">
                Nodo_Acceso_Seguro
              </span>
            </div>
            <span className="rounded border border-primary/30 bg-primary/10 px-xs py-0.5 font-code-md text-[10px] text-primary">
              ACCESO_LISTO
            </span>
          </div>
          <div className="grid grid-cols-3 gap-md">
            {["router", "lan", "dns", "security", "terminal", "cloud"].map((icon) => (
              <div className="grid aspect-square place-items-center rounded-xl border border-outline-variant/20 bg-surface-container-lowest/60" key={icon}>
                <Icon className="text-4xl text-tertiary" name={icon} />
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

type AuthInputProps = {
  icon: string;
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  type: string;
  value: string;
};

function AuthInput({ icon, label, onChange, placeholder, type, value }: AuthInputProps) {
  return (
    <div className="space-y-xs">
      <label className="font-label-md text-label-md text-on-surface-variant">
        {label}
      </label>
      <div className="group relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-outline transition-colors group-focus-within:text-tertiary" name={icon} />
        <input
          className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-lowest py-3 pl-11 pr-4 font-body-md text-body-md text-on-surface transition-all focus:border-tertiary focus:outline-none focus:ring-2 focus:ring-tertiary/50"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required
          type={type}
          value={value}
        />
      </div>
    </div>
  );
}











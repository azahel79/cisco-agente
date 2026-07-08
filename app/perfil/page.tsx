"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Icon } from "@/components/icon";
import { loadHistory } from "@/lib/history-store";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  name: string;
  email: string;
  authMethod: string;
  role: string;
  avatarUrl?: string;
};

type SecuritySettings = {
  mfa: boolean;
  sessionAlerts: boolean;
};

const PROFILE_KEY = "cisco-agent-profile";
const SECURITY_KEY = "cisco-agent-security";

const defaultProfile: Profile = {
  name: "azahel de jesus",
  email: "azapapu79@gmail.com",
  authMethod: "Correo",
  role: "Especialista en operaciones de red"
};

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [draftProfile, setDraftProfile] = useState<Profile>(defaultProfile);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [security, setSecurity] = useState<SecuritySettings>({ mfa: true, sessionAlerts: true });
  const [stats, setStats] = useState({
    consultations: 0,
    saved: 0,
    copied: 339
  });

  useEffect(() => {
    async function loadProfile() {
      const history = await loadHistory();
      setStats({
        consultations: history.length,
        saved: history.filter((item) => item.favorite).length,
        copied: 339 + history.length * 4
      });

      const storedProfile = readStoredProfile();
      const storedSecurity = readStoredSecurity();
      if (storedSecurity) setSecurity(storedSecurity);

      const supabase = createClient();
      const {
        data: { user }
      } = (await supabase?.auth.getUser()) || { data: { user: null } };

      const nextProfile: Profile = {
        ...defaultProfile,
        ...storedProfile,
        ...(user
          ? {
              name: storedProfile?.name || user.user_metadata?.full_name || user.user_metadata?.name || defaultProfile.name,
              email: storedProfile?.email || user.email || defaultProfile.email,
              authMethod: "Correo",
              role: storedProfile?.role || user.user_metadata?.role || defaultProfile.role,
              avatarUrl: storedProfile?.avatarUrl
            }
          : {})
      };

      setProfile(nextProfile);
      setDraftProfile(nextProfile);
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
    }

    loadProfile();
  }, []);

  function readStoredProfile() {
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      return raw ? (JSON.parse(raw) as Partial<Profile>) : null;
    } catch {
      return null;
    }
  }

  function readStoredSecurity() {
    try {
      const raw = window.localStorage.getItem(SECURITY_KEY);
      return raw ? (JSON.parse(raw) as SecuritySettings) : null;
    } catch {
      return null;
    }
  }

  function updateDraft(field: keyof Profile, value: string) {
    setDraftProfile((currentProfile) => ({ ...currentProfile, [field]: value }));
  }

  async function saveProfile() {
    setSaving(true);
    setNotice("");

    const normalizedProfile = {
      ...draftProfile,
      name: draftProfile.name.trim() || defaultProfile.name,
      email: draftProfile.email.trim() || defaultProfile.email,
      role: draftProfile.role.trim() || defaultProfile.role
    };

    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(normalizedProfile));
    setProfile(normalizedProfile);
    setDraftProfile(normalizedProfile);
    setEditing(false);

    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: normalizedProfile.name,
          role: normalizedProfile.role,
          avatar_url: normalizedProfile.avatarUrl
        }
      });

      if (error) {
        setNotice("Perfil guardado localmente. Supabase no pudo actualizar metadata en este momento.");
        setSaving(false);
        return;
      }
    }

    setNotice("Perfil actualizado correctamente.");
    setSaving(false);
  }

  function cancelEdit() {
    setDraftProfile(profile);
    setEditing(false);
    setNotice("");
  }

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Selecciona una imagen valida para tu avatar.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const avatarUrl = String(reader.result);
      const nextProfile = { ...draftProfile, avatarUrl };
      setDraftProfile(nextProfile);
      setProfile(nextProfile);
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
      setNotice("Avatar actualizado.");
    };
    reader.readAsDataURL(file);
  }

  async function logout() {
    const supabase = createClient();
    await supabase?.auth.signOut();
    router.push("/login");
  }

  function toggleSecurity(field: keyof SecuritySettings) {
    const nextSecurity = { ...security, [field]: !security[field] };
    setSecurity(nextSecurity);
    window.localStorage.setItem(SECURITY_KEY, JSON.stringify(nextSecurity));
  }

  const initials = draftProfile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "AD";

  return (
    <AppShell title="Configuracion de perfil">
      <div className="mx-auto max-w-6xl space-y-lg p-side-margin pb-32 md:pb-lg">
        <section className="glass-panel relative flex flex-col items-center gap-lg overflow-hidden rounded-xl p-lg md:flex-row md:items-start">
          <div className="pointer-events-none absolute -right-20 -top-20 opacity-10">
            <Icon className="text-[200px]" fill name="hub" />
          </div>
          <div className="relative">
            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-primary bg-surface-container-low p-1">
              <div className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-primary/15">
                {draftProfile.avatarUrl ? (
                  <Image alt="Avatar de usuario" className="h-full w-full object-cover" height={128} src={draftProfile.avatarUrl} unoptimized width={128} />
                ) : (
                  <span className="font-headline-lg text-4xl font-black text-primary">{initials}</span>
                )}
              </div>
            </div>
            <input ref={fileInputRef} accept="image/*" className="hidden" onChange={handleAvatarChange} type="file" />
            <button
              className="absolute bottom-0 right-0 rounded-full bg-primary-container p-2 text-on-primary-container shadow-lg transition-transform hover:scale-110"
              onClick={() => fileInputRef.current?.click()}
              title="Cambiar avatar"
              type="button"
            >
              <Icon className="text-sm" name="photo_camera" />
            </button>
          </div>
          <div className="flex-1 space-y-sm text-center md:text-left">
            <div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface">{profile.name}</h1>
              <p className="font-code-md text-code-md text-tertiary">{profile.role}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-xs md:justify-start">
              <div className="flex items-center gap-1 rounded-full border border-outline-variant/30 bg-surface-container-high px-3 py-1">
                <Icon className="text-xs text-primary" name="verified_user" />
                <span className="font-label-md text-label-md text-on-surface-variant">
                  Acceso: {profile.authMethod}
                </span>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-outline-variant/30 bg-surface-container-high px-3 py-1">
                <Icon className="text-xs text-tertiary" name="mail" />
                <span className="font-label-md text-label-md text-on-surface-variant">{profile.email}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-md pt-sm md:justify-start">
              {editing ? (
                <>
                  <button className="flex items-center gap-2 rounded-lg bg-primary-container px-6 py-2 font-label-md text-label-md text-on-primary-container transition-all hover:brightness-110" disabled={saving} onClick={saveProfile} type="button">
                    <Icon className="text-sm" name="save" />
                    {saving ? "Guardando..." : "Guardar cambios"}
                  </button>
                  <button className="flex items-center gap-2 rounded-lg border border-outline-variant px-6 py-2 font-label-md text-label-md text-on-surface-variant transition-all hover:bg-surface-container-high" onClick={cancelEdit} type="button">
                    <Icon className="text-sm" name="close" />
                    Cancelar
                  </button>
                </>
              ) : (
                <button className="flex items-center gap-2 rounded-lg bg-primary-container px-6 py-2 font-label-md text-label-md text-on-primary-container transition-all hover:brightness-110" onClick={() => setEditing(true)} type="button">
                  <Icon className="text-sm" name="edit" />
                  Editar perfil
                </button>
              )}
              <button className="flex items-center gap-2 rounded-lg border border-outline-variant px-6 py-2 font-label-md text-label-md text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-error" onClick={logout} type="button">
                <Icon className="text-sm" name="logout" />
                Cerrar sesion
              </button>
            </div>
          </div>
        </section>

        {notice ? (
          <p className="rounded-lg border border-tertiary/20 bg-tertiary/10 px-sm py-xs text-body-md text-tertiary">
            {notice}
          </p>
        ) : null}

        <section className="grid grid-cols-1 gap-grid-gutter sm:grid-cols-2 lg:grid-cols-3">
          <StatCard color="text-primary" id="QUERY_ID: 9942" icon="chat_bubble" label="Consultas realizadas" value={stats.consultations.toString()} />
          <StatCard color="text-secondary" id="SOLUTION_HASH: 771A" icon="bookmark_check" label="Soluciones guardadas" value={stats.saved.toString()} />
          <StatCard color="text-green-400" id="CMD_LOG: 2026" icon="terminal" label="Comandos copiados" value={stats.copied.toString()} />
        </section>

        <section className="grid grid-cols-1 gap-grid-gutter lg:grid-cols-2">
          <div className="glass-panel space-y-md rounded-xl p-lg">
            <h3 className="flex items-center gap-2 font-headline-sm text-headline-sm text-primary">
              <Icon name="settings_suggest" />
              Configuracion de cuenta
            </h3>
            <div className="space-y-sm">
              <label className="block space-y-1">
                <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Nombre completo</span>
                <input
                  className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-md text-on-surface outline-none transition-all focus:border-tertiary focus:ring-1 focus:ring-tertiary disabled:opacity-70"
                  disabled={!editing}
                  onChange={(event) => updateDraft("name", event.target.value)}
                  type="text"
                  value={draftProfile.name}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Correo electronico</span>
                <input
                  className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-md text-on-surface outline-none transition-all focus:border-tertiary focus:ring-1 focus:ring-tertiary disabled:cursor-not-allowed disabled:text-on-surface-variant disabled:opacity-70"
                  disabled={!editing}
                  onChange={(event) => updateDraft("email", event.target.value)}
                  type="email"
                  value={draftProfile.email}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">Rol tecnico</span>
                <input
                  className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-lowest p-md text-on-surface outline-none transition-all focus:border-tertiary focus:ring-1 focus:ring-tertiary disabled:opacity-70"
                  disabled={!editing}
                  onChange={(event) => updateDraft("role", event.target.value)}
                  type="text"
                  value={draftProfile.role}
                />
              </label>
            </div>
          </div>

          <div className="glass-panel space-y-md rounded-xl p-lg">
            <h3 className="flex items-center gap-2 font-headline-sm text-headline-sm text-primary">
              <Icon name="security" />
              Seguridad y acceso
            </h3>
            <div className="space-y-md">
              <SecurityRow enabled={security.mfa} icon="key" label="Autenticacion multifactor" onToggle={() => toggleSecurity("mfa")} text={`Protegido via ${profile.authMethod}`} />
              <SecurityRow enabled={security.sessionAlerts} icon="notifications_active" label="Notificaciones de sesion" onToggle={() => toggleSecurity("sessionAlerts")} text="Alertas de nuevo acceso" />
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

type StatCardProps = {
  color: string;
  icon: string;
  id: string;
  label: string;
  value: string;
};

function StatCard({ color, icon, id, label, value }: StatCardProps) {
  return (
    <div className="glass-panel relative flex h-40 flex-col justify-between rounded-xl border-t-2 border-tertiary p-md">
      <span className="absolute right-3 top-2 font-code-md text-[10px] text-tertiary/60">{id}</span>
      <div className="flex items-center justify-between">
        <Icon className={`text-3xl ${color}`} name={icon} />
        <span className="rounded bg-surface-container-high px-2 py-0.5 font-code-md text-xs text-on-surface-variant">Activo</span>
      </div>
      <div>
        <div className="font-headline-lg text-3xl font-black text-on-surface">{value}</div>
        <div className="font-label-md text-label-md text-on-surface-variant">{label}</div>
      </div>
    </div>
  );
}

function SecurityRow({ enabled, icon, label, onToggle, text }: { enabled: boolean; icon: string; label: string; onToggle: () => void; text: string }) {
  return (
    <div className="flex items-center justify-between gap-md rounded-lg border border-outline-variant/10 bg-surface-container-lowest/50 p-md">
      <div className="flex items-center gap-md">
        <Icon className="text-tertiary" name={icon} />
        <div>
          <p className="font-body-md text-body-md text-on-surface">{label}</p>
          <p className="font-label-md text-label-md text-on-surface-variant">{text}</p>
        </div>
      </div>
      <button
        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase transition-colors ${enabled ? "bg-green-500/20 text-green-400" : "bg-surface-container-high text-on-surface-variant"}`}
        onClick={onToggle}
        type="button"
      >
        {enabled ? "Activo" : "Inactivo"}
      </button>
    </div>
  );
}



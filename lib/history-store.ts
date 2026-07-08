"use client";

import type { AgentSolution, HistoryItem } from "@/types";
import { createClient } from "@/lib/supabase/client";

const STORAGE_KEY = "cisco-support-agent-history";

function removeDemoItems(items: HistoryItem[]) {
  return items.filter((item) => !item.id.startsWith("seed-"));
}

export function getLocalHistory(): HistoryItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as HistoryItem[];
    const realItems = removeDemoItems(parsed);

    if (realItems.length !== parsed.length) {
      saveLocalHistory(realItems);
    }

    return realItems;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

export function saveLocalHistory(items: HistoryItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(removeDemoItems(items)));
}

export async function addHistoryItem(problem: string, solution: AgentSolution) {
  const newItem: HistoryItem = {
    id: crypto.randomUUID(),
    title: solution.title,
    problem,
    category: solution.category,
    severity: solution.severity,
    status: "Resuelto",
    created_at: new Date().toISOString(),
    solution
  };

  const localItems = [newItem, ...getLocalHistory()];
  saveLocalHistory(localItems);

  const supabase = createClient();
  if (!supabase) {
    return newItem;
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return newItem;
  }

  const { error } = await supabase.from("consultations").insert({
    id: newItem.id,
    user_id: user.id,
    title: newItem.title,
    problem: newItem.problem,
    category: newItem.category,
    severity: newItem.severity,
    status: newItem.status,
    solution: newItem.solution
  });

  if (error) {
    console.error("No se pudo guardar la consulta en Supabase:", error.message);
  }

  return newItem;
}

export async function loadHistory() {
  const supabase = createClient();
  if (!supabase) {
    return getLocalHistory();
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return getLocalHistory();
  }

  const { data, error } = await supabase
    .from("consultations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("No se pudo cargar el historial desde Supabase:", error.message);
    return getLocalHistory();
  }

  if (!data?.length) {
    saveLocalHistory([]);
    return [];
  }

  const items = data.map((item) => ({
    id: item.id,
    title: item.title,
    problem: item.problem,
    category: item.category,
    severity: item.severity,
    status: item.status,
    created_at: item.created_at,
    solution: item.solution,
    favorite: item.favorite
  })) as HistoryItem[];

  saveLocalHistory(items);
  return items;
}
export async function updateHistoryFavorite(id: string, favorite: boolean) {
  const localItems = getLocalHistory().map((item) =>
    item.id === id ? { ...item, favorite } : item
  );
  saveLocalHistory(localItems);

  const supabase = createClient();
  if (!supabase) return;

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return;

  const { error } = await supabase
    .from("consultations")
    .update({ favorite })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("No se pudo actualizar favorito en Supabase:", error.message);
  }
}

export async function addManualFavorite(problem: string, title?: string) {
  const solution: AgentSolution = {
    title: title?.trim() || "Consulta favorita pendiente de diagnostico",
    category: "Favorito manual",
    severity: "Informativo",
    probableDiagnosis:
      "Consulta agregada manualmente a favoritos. Ejecuta el diagnostico desde el panel principal para generar una solucion completa con comandos y validacion.",
    possibleCause:
      "Pendiente de analisis. Agrega sintomas, topologia, comandos show y cambios recientes para obtener una causa probable precisa.",
    immediateActions: [
      "Documentar topologia, interfaces, VLANs, direccionamiento y alcance del impacto.",
      "Tomar evidencia inicial antes de aplicar cambios.",
      "Ejecutar la consulta completa desde el panel del agente."
    ],
    recommendedSteps: [
      "Abrir esta consulta desde favoritos o historial.",
      "Copiar el problema al panel de nueva consulta.",
      "Agregar salidas CLI relevantes.",
      "Solicitar diagnostico completo al agente.",
      "Guardar la solucion generada como favorita.",
      "Validar cambios en laboratorio o ventana controlada."
    ],
    verificationSteps: [
      "Confirmar el alcance del problema.",
      "Identificar equipo, puerto, VLAN y gateway involucrado.",
      "Revisar configuracion antes de cambiarla.",
      "Guardar evidencia de comandos show.",
      "Comparar contra el diseno esperado."
    ],
    correctionSteps: [
      "Pendiente de diagnostico automatico.",
      "No aplicar cambios hasta tener causa probable.",
      "Usar el agente para obtener comandos especificos.",
      "Validar impacto antes de ejecutar configuracion.",
      "Documentar resultado final."
    ],
    commands: [
      "# Consulta pendiente de diagnostico",
      "SW1# show vlan brief",
      "SW1# show interfaces trunk",
      "R1# show ip interface brief",
      "R1# show running-config",
      "R1# show logging"
    ],
    validation: [
      "Generar diagnostico completo desde el panel principal.",
      "Confirmar conectividad despues de aplicar cambios.",
      "Guardar la solucion final en favoritos."
    ],
    risks: [
      "Una consulta manual no reemplaza un diagnostico tecnico completo.",
      "No ejecutes comandos de correccion sin revisar el impacto."
    ],
    notes: "Favorito creado manualmente para dar seguimiento a una consulta importante."
  };

  const item = await addHistoryItem(problem, solution);
  await updateHistoryFavorite(item.id, true);
  return { ...item, favorite: true };
}

export type Severity = "Informativo" | "Bajo" | "Medio" | "Alto" | "Critico";

export type AgentSolution = {
  title: string;
  category: string;
  severity: Severity;
  probableDiagnosis: string;
  possibleCause: string;
  immediateActions?: string[];
  recommendedSteps: string[];
  verificationSteps?: string[];
  correctionSteps?: string[];
  commands: string[];
  validation: string[];
  risks?: string[];
  notes?: string;
};

export type HistoryItem = {
  id: string;
  title: string;
  problem: string;
  category: string;
  severity: Severity;
  status: "Resuelto" | "Pendiente" | "Revisar";
  created_at: string;
  solution: AgentSolution;
  favorite?: boolean;
};

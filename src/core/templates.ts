import type { CalendarGoalInput } from "@/core/calendar-engine";
import type {
  IsoDateString,
  LifeArea,
  Locale,
} from "@/models/schemas/common.schema";
import type { GoalKind, HabitRuleConfig } from "@/models/schemas/goal.schema";

export interface GoalTemplate {
  readonly id: string;
  readonly area: LifeArea;
  readonly kind: GoalKind;
  readonly title: Record<Locale, string>;
  readonly start_date?: IsoDateString | null;
  readonly end_date?: IsoDateString | null;
  readonly rule_config?: HabitRuleConfig | null;
}

/**
 * Curated bilingual templates for the 6 life areas:
 * health (Salud/Saúde), finance (Finanzas/Finanças), career (Trabajo/Proyectos),
 * relationships (Familia/Família), growth (Aprendizaje/Aprendizado),
 * creativity (Bienestar/Bem-estar).
 */
export const CURATED_GOAL_TEMPLATES: readonly GoalTemplate[] = [
  // Salud / Saúde
  {
    id: "tpl-health-run",
    area: "health",
    kind: "milestone",
    title: {
      es: "Correr primera carrera 10K",
      "pt-BR": "Correr primeira prova 10K",
    },
    start_date: "2027-05-15",
  },
  {
    id: "tpl-health-train",
    area: "health",
    kind: "habit",
    title: {
      es: "Entrenar fuerza 3×/sem",
      "pt-BR": "Treinar força 3×/sem",
    },
    start_date: "2027-01-04",
    end_date: "2027-12-31",
    rule_config: { frequency: "weekly", daysOfWeek: [1, 3, 5] },
  },
  {
    id: "tpl-health-checkup",
    area: "health",
    kind: "milestone",
    title: {
      es: "Chequeo médico anual",
      "pt-BR": "Check-up médico anual",
    },
    start_date: "2027-02-10",
  },
  // Finanzas / Finanças
  {
    id: "tpl-finance-emergency",
    area: "finance",
    kind: "phase",
    title: {
      es: "Fondo de emergencia Q1",
      "pt-BR": "Reserva de emergência Q1",
    },
    start_date: "2027-01-15",
    end_date: "2027-03-31",
  },
  {
    id: "tpl-finance-review",
    area: "finance",
    kind: "habit",
    title: {
      es: "Revisión de presupuesto",
      "pt-BR": "Revisão do orçamento",
    },
    start_date: "2027-01-01",
    end_date: "2027-12-31",
    rule_config: { frequency: "monthly", dayOfMonth: 10 },
  },
  {
    id: "tpl-finance-savings",
    area: "finance",
    kind: "milestone",
    title: {
      es: "Meta de ahorro semestral",
      "pt-BR": "Meta de poupança semestral",
    },
    start_date: "2027-06-30",
  },
  // Trabajo / Proyectos
  {
    id: "tpl-career-launch",
    area: "career",
    kind: "milestone",
    title: {
      es: "Lanzar versión 1.0",
      "pt-BR": "Lançar versão 1.0",
    },
    start_date: "2027-02-10",
  },
  {
    id: "tpl-career-sprint",
    area: "career",
    kind: "phase",
    title: {
      es: "Sprint expansión comercial",
      "pt-BR": "Sprint expansão comercial",
    },
    start_date: "2027-04-05",
    end_date: "2027-05-20",
  },
  {
    id: "tpl-career-portfolio",
    area: "career",
    kind: "milestone",
    title: {
      es: "Actualizar portafolio",
      "pt-BR": "Atualizar portfólio",
    },
    start_date: "2027-09-15",
  },
  // Familia / Família
  {
    id: "tpl-family-trip",
    area: "relationships",
    kind: "phase",
    title: {
      es: "Viaje familiar de año",
      "pt-BR": "Viagem em família",
    },
    start_date: "2027-07-12",
    end_date: "2027-07-22",
  },
  {
    id: "tpl-family-dinner",
    area: "relationships",
    kind: "habit",
    title: {
      es: "Cena en familia sin móvil",
      "pt-BR": "Jantar em família sem tela",
    },
    start_date: "2027-01-01",
    end_date: "2027-12-31",
    rule_config: { frequency: "weekly", daysOfWeek: [0] },
  },
  {
    id: "tpl-family-celebration",
    area: "relationships",
    kind: "milestone",
    title: {
      es: "Celebración aniversario",
      "pt-BR": "Celebração de aniversário",
    },
    start_date: "2027-11-20",
  },
  // Aprendizaje / Aprendizado
  {
    id: "tpl-growth-reading",
    area: "growth",
    kind: "habit",
    title: {
      es: "Lectura estratégica 30 min",
      "pt-BR": "Leitura estratégica 30 min",
    },
    start_date: "2027-02-01",
    end_date: "2027-02-28",
    rule_config: { frequency: "weekly", daysOfWeek: [2, 3, 4] },
  },
  {
    id: "tpl-growth-course",
    area: "growth",
    kind: "phase",
    title: {
      es: "Certificación anual",
      "pt-BR": "Certificação anual",
    },
    start_date: "2027-08-02",
    end_date: "2027-09-30",
  },
  {
    id: "tpl-growth-language",
    area: "growth",
    kind: "milestone",
    title: {
      es: "Examen de idioma B2",
      "pt-BR": "Exame de proficiência B2",
    },
    start_date: "2027-10-22",
  },
  // Bienestar / Bem-estar
  {
    id: "tpl-wellbeing-sleep",
    area: "creativity",
    kind: "phase",
    title: {
      es: "Reto descanso reparador",
      "pt-BR": "Desafio sono reparador",
    },
    start_date: "2027-02-01",
    end_date: "2027-02-21",
  },
  {
    id: "tpl-wellbeing-journal",
    area: "creativity",
    kind: "milestone",
    title: {
      es: "Cierre de gratitud anual",
      "pt-BR": "Revisão de gratidão anual",
    },
    start_date: "2027-12-20",
  },
  {
    id: "tpl-wellbeing-unplug",
    area: "creativity",
    kind: "milestone",
    title: {
      es: "Retiro digital de fin de año",
      "pt-BR": "Retiro digital de fim de ano",
    },
    start_date: "2027-05-15",
  },
] as const;

export function getTemplatesByArea(area: LifeArea): readonly GoalTemplate[] {
  return CURATED_GOAL_TEMPLATES.filter((t) => t.area === area);
}

/**
 * Returns sample 2027 goals localized for previewing PDFs and testing overflow,
 * special characters (á é í ó ú ñ ¿ ¡ ã õ ç â ê ô), February 4-row grid, and May 6-row grid.
 */
export function buildSampleGoals(locale: Locale): CalendarGoalInput[] {
  return CURATED_GOAL_TEMPLATES.map((tpl) => ({
    id: tpl.id,
    area: tpl.area,
    kind: tpl.kind,
    title: tpl.title[locale],
    start_date: tpl.start_date ?? null,
    end_date: tpl.end_date ?? null,
    rule_config: tpl.rule_config ?? null,
  }));
}

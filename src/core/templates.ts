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
  readonly shortLabel: Record<Locale, string>;
  readonly tactics: Record<Locale, readonly string[]>;
  readonly start_date?: IsoDateString | null;
  readonly end_date?: IsoDateString | null;
  readonly rule_config?: HabitRuleConfig | null;
}

/**
 * Curated bilingual templates for the 6 life areas:
 * health (Salud/Saúde), finance (Finanzas/Finanças), career (Trabajo/Proyectos),
 * relationships (Familia/Família), growth (Aprendizaje/Aprendizado),
 * creativity (Bienestar/Bem-estar).
 * Every template includes a unique `id`, a concise `shortLabel` (<= 20 chars),
 * and 3–4 concrete execution `tactics` used in the Action Book Mini Libro.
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
    shortLabel: {
      es: "Carrera 10K",
      "pt-BR": "Prova 10K",
    },
    tactics: {
      es: [
        "Elegir fecha e inscribirse con al menos 12 semanas de anticipación.",
        "Entrenar 3 días por semana alternando trote suave y progresión.",
        "Registrar kilómetros semanales y descansar 48 h antes de la carrera.",
      ],
      "pt-BR": [
        "Escolher a data e fazer a inscrição com 12 semanas de antecedência.",
        "Treinar 3 dias por semana alternando trote leve e progressão.",
        "Registrar a quilometragem semanal e descansar 48 h antes da prova.",
      ],
    },
    start_date: "2027-05-15",
  },
  {
    id: "tpl-health-train",
    area: "health",
    kind: "habit",
    title: {
      es: "Entrenar fuerza 3 veces por semana",
      "pt-BR": "Treinar força 3 vezes por semana",
    },
    shortLabel: {
      es: "Fuerza 3×/sem",
      "pt-BR": "Força 3×/sem",
    },
    tactics: {
      es: [
        "Bloquear horario fijo lunes, miércoles y viernes en el calendario.",
        "Preparar la ropa deportiva la noche anterior para reducir fricción.",
        "Empezar con sesiones de 30 minutos y aumentar carga cada 3 semanas.",
      ],
      "pt-BR": [
        "Bloquear horário fixo segunda, quarta e sexta na agenda.",
        "Deixar a roupa separada na noite anterior para evitar desculpas.",
        "Começar com sessões de 30 minutos e evoluir a carga a cada 3 semanas.",
      ],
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
      es: "Chequeo médico anual completo",
      "pt-BR": "Check-up médico anual completo",
    },
    shortLabel: {
      es: "Chequeo médico",
      "pt-BR": "Check-up anual",
    },
    tactics: {
      es: [
        "Agendar consulta clínica y análisis de laboratorio en enero.",
        "Anotar dudas, antecedentes y síntomas previos para la cita.",
        "Definir un plan de seguimiento con los resultados obtenidos.",
      ],
      "pt-BR": [
        "Agendar consulta clínica e exames laboratoriais já em janeiro.",
        "Anotar dúvidas e histórico recente antes de ir à consulta.",
        "Definir um plano de acompanhamento com base nos resultados.",
      ],
    },
    start_date: "2027-02-10",
  },
  // Finanzas / Finanças
  {
    id: "tpl-finance-emergency",
    area: "finance",
    kind: "phase",
    title: {
      es: "Construir fondo de emergencia Q1",
      "pt-BR": "Construir reserva de emergência Q1",
    },
    shortLabel: {
      es: "Fondo emergencia",
      "pt-BR": "Reserva Q1",
    },
    tactics: {
      es: [
        "Calcular el costo de vida esencial de 3 a 6 meses.",
        "Automatizar transferencia fija el día que ingresan tus recursos.",
        "Guardar el fondo en una cuenta separada y de liquidez diaria.",
      ],
      "pt-BR": [
        "Calcular o custo de vida essencial de 3 a 6 meses.",
        "Automatizar uma transferência fixa logo após receber a renda.",
        "Manter o valor em conta separada com liquidez diária.",
      ],
    },
    start_date: "2027-01-15",
    end_date: "2027-03-31",
  },
  {
    id: "tpl-finance-review",
    area: "finance",
    kind: "habit",
    title: {
      es: "Revisión mensual de presupuesto",
      "pt-BR": "Revisão mensal do orçamento",
    },
    shortLabel: {
      es: "Presupuesto",
      "pt-BR": "Orçamento",
    },
    tactics: {
      es: [
        "Dedicar 25 minutos el día 10 de cada mes sin interrupciones.",
        "Revisar gastos fijos, suscripciones activas y porcentaje ahorrado.",
        "Ajustar límites del mes siguiente según lo realmente gastado.",
      ],
      "pt-BR": [
        "Reservar 25 minutos todo dia 10 sem interrupções.",
        "Revisar gastos fixos, assinaturas ativas e taxa de poupança.",
        "Ajustar os tetos do mês seguinte conforme o gasto real.",
      ],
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
      es: "Meta de ahorro del primer semestre",
      "pt-BR": "Meta de poupança do primeiro semestre",
    },
    shortLabel: {
      es: "Meta ahorro",
      "pt-BR": "Meta poupança",
    },
    tactics: {
      es: [
        "Dividir el monto objetivo en 6 aportes mensuales iguales.",
        "Eliminar al menos un gasto hormiga recurrente al inicio del año.",
        "Evaluar avances el 31 de marzo para corregir rumbo a tiempo.",
      ],
      "pt-BR": [
        "Dividir o valor alvo em 6 depósitos mensais iguais.",
        "Cortar ao menos um gasto recorrente desnecessário no início do ano.",
        "Avaliar o acumulado em 31 de março para ajustar se necessário.",
      ],
    },
    start_date: "2027-06-30",
  },
  // Trabajo / Proyectos
  {
    id: "tpl-career-launch",
    area: "career",
    kind: "milestone",
    title: {
      es: "Lanzar versión 1.0 del proyecto",
      "pt-BR": "Lançar versão 1.0 do projeto",
    },
    shortLabel: {
      es: "Lanzar v1.0",
      "pt-BR": "Lançar v1.0",
    },
    tactics: {
      es: [
        "Definir el alcance mínimo indispensable y congelar extras.",
        "Completar pruebas con 3 personas reales antes de publicar.",
        "Preparar mensaje de lanzamiento y lista de seguimiento post-salida.",
      ],
      "pt-BR": [
        "Definir o escopo mínimo viável e adiar recursos extras.",
        "Realizar testes com 3 pessoas reais antes da publicação.",
        "Preparar comunicado de lançamento e lista de acompanhamento.",
      ],
    },
    start_date: "2027-02-10",
  },
  {
    id: "tpl-career-sprint",
    area: "career",
    kind: "phase",
    title: {
      es: "Sprint de expansión comercial",
      "pt-BR": "Sprint de expansão comercial",
    },
    shortLabel: {
      es: "Sprint comercial",
      "pt-BR": "Sprint vendas",
    },
    tactics: {
      es: [
        "Listar 30 contactos o canales prioritarios para prospección semanal.",
        "Bloquear 90 minutos diarios de trabajo profundo sin notificaciones.",
        "Medir conversiones cada viernes y doblar esfuerzo en lo que funcione.",
      ],
      "pt-BR": [
        "Listar 30 contatos ou canais prioritários para contato semanal.",
        "Bloquear 90 minutos diários de foco profundo sem notificações.",
        "Medir conversões toda sexta e dobrar o foco no melhor canal.",
      ],
    },
    start_date: "2027-04-05",
    end_date: "2027-05-20",
  },
  {
    id: "tpl-career-portfolio",
    area: "career",
    kind: "milestone",
    title: {
      es: "Actualizar portafolio profesional",
      "pt-BR": "Atualizar portfólio profissional",
    },
    shortLabel: {
      es: "Portafolio",
      "pt-BR": "Portfólio",
    },
    tactics: {
      es: [
        "Seleccionar los 3 mejores casos de éxito con resultados medibles.",
        "Redactar síntesis clara de problema, proceso e impacto.",
        "Publicar versión renovada y compartir con tu red clave.",
      ],
      "pt-BR": [
        "Selecionar os 3 melhores projetos com resultados mensuráveis.",
        "Escrever resumo claro de problema, processo e impacto.",
        "Publicar a nova versão e compartilhar com sua rede estratégica.",
      ],
    },
    start_date: "2027-09-15",
  },
  // Familia / Família
  {
    id: "tpl-family-trip",
    area: "relationships",
    kind: "phase",
    title: {
      es: "Viaje familiar de vacaciones",
      "pt-BR": "Viagem em família de férias",
    },
    shortLabel: {
      es: "Viaje familiar",
      "pt-BR": "Viagem família",
    },
    tactics: {
      es: [
        "Acordar destino y presupuesto máximo con 4 meses de margen.",
        "Reservar transporte y alojamiento antes de mayo para ahorrar.",
        "Armar itinerario flexible dejando tiempo real de descanso.",
      ],
      "pt-BR": [
        "Definir destino e orçamento máximo com 4 meses de antecedência.",
        "Reservar transporte e hospedagem antes de maio para economizar.",
        "Montar roteiro flexível reservando tempo real de descanso.",
      ],
    },
    start_date: "2027-07-12",
    end_date: "2027-07-22",
  },
  {
    id: "tpl-family-dinner",
    area: "relationships",
    kind: "habit",
    title: {
      es: "Cena en familia sin pantallas",
      "pt-BR": "Jantar em família sem telas",
    },
    shortLabel: {
      es: "Cena familia",
      "pt-BR": "Jantar família",
    },
    tactics: {
      es: [
        "Acordar una hora fija cada domingo para cenar juntos.",
        "Dejar teléfonos en silencio fuera de la mesa durante 60 minutos.",
        "Rotar una pregunta simple para compartir lo mejor de la semana.",
      ],
      "pt-BR": [
        "Combinar um horário fixo todo domingo para jantar juntos.",
        "Deixar celulares fora da mesa por 60 minutos.",
        "Fazer uma pergunta simples para compartilhar o melhor da semana.",
      ],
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
      es: "Celebración de aniversario familiar",
      "pt-BR": "Celebração de aniversário em família",
    },
    shortLabel: {
      es: "Aniversario",
      "pt-BR": "Aniversário",
    },
    tactics: {
      es: [
        "Confirmar lista de invitados y reserva con un mes de anticipación.",
        "Delegar tareas de organización para disfrutar el encuentro.",
        "Imprimir o guardar las mejores fotos en un álbum compartido.",
      ],
      "pt-BR": [
        "Confirmar convidados e reserva com um mês de antecedência.",
        "Dividir tarefas simples para aproveitar melhor o encontro.",
        "Salvar ou imprimir as melhores fotos em um álbum compartilhado.",
      ],
    },
    start_date: "2027-11-20",
  },
  // Aprendizaje / Aprendizado
  {
    id: "tpl-growth-reading",
    area: "growth",
    kind: "habit",
    title: {
      es: "Lectura estratégica 30 minutos",
      "pt-BR": "Leitura estratégica 30 minutos",
    },
    shortLabel: {
      es: "Lectura 30 min",
      "pt-BR": "Leitura 30 min",
    },
    tactics: {
      es: [
        "Mantener el libro visible sobre el escritorio o mesa de noche.",
        "Leer antes de revisar redes sociales o correo por la mañana.",
        "Anotar una idea aplicable por capítulo al terminar.",
      ],
      "pt-BR": [
        "Deixar o livro visível na mesa de trabalho ou cabeceira.",
        "Ler antes de abrir redes sociais ou e-mails pela manhã.",
        "Registrar uma ideia prática ao fim de cada capítulo.",
      ],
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
      es: "Completar certificación anual",
      "pt-BR": "Concluir certificação anual",
    },
    shortLabel: {
      es: "Certificación",
      "pt-BR": "Certificação",
    },
    tactics: {
      es: [
        "Dividir los módulos por semana y fijar fecha límite real.",
        "Estudiar en bloques de 45 minutos con apuntes propios.",
        "Aplicar cada tema en un mini proyecto práctico inmediato.",
      ],
      "pt-BR": [
        "Distribuir os módulos por semana com prazos realistas.",
        "Estudar em blocos de 45 minutos fazendo anotações próprias.",
        "Aplicar cada conceito em um mini projeto prático.",
      ],
    },
    start_date: "2027-08-02",
    end_date: "2027-09-30",
  },
  {
    id: "tpl-growth-language",
    area: "growth",
    kind: "milestone",
    title: {
      es: "Presentar examen de idioma B2",
      "pt-BR": "Fazer exame de proficiência B2",
    },
    shortLabel: {
      es: "Examen B2",
      "pt-BR": "Exame B2",
    },
    tactics: {
      es: [
        "Practicar conversación y escucha 20 minutos cuatro veces por semana.",
        "Resolver dos simulacros completos cronometrados en septiembre.",
        "Revisar vocabulario recurrente y descansar bien la víspera.",
      ],
      "pt-BR": [
        "Praticar conversação e escuta 20 minutos quatro vezes por semana.",
        "Fazer dois simulados completos cronometrados em setembro.",
        "Revisar vocabulário chave e dormir bem na véspera da prova.",
      ],
    },
    start_date: "2027-10-22",
  },
  // Bienestar / Bem-estar
  {
    id: "tpl-wellbeing-sleep",
    area: "creativity",
    kind: "phase",
    title: {
      es: "Reto de descanso reparador 21 días",
      "pt-BR": "Desafio sono reparador 21 dias",
    },
    shortLabel: {
      es: "Descanso 21d",
      "pt-BR": "Sono 21d",
    },
    tactics: {
      es: [
        "Fijar alarma de desconexión digital 45 minutos antes de dormir.",
        "Mantener horario constante para acostarse y despertar.",
        "Reducir cafeína después de las 15:00 h durante las tres semanas.",
      ],
      "pt-BR": [
        "Criar alarme de pausa digital 45 minutos antes de deitar.",
        "Manter horário regular para dormir e acordar.",
        "Evitar cafeína após as 15h durante as três semanas.",
      ],
    },
    start_date: "2027-02-01",
    end_date: "2027-02-21",
  },
  {
    id: "tpl-wellbeing-journal",
    area: "creativity",
    kind: "milestone",
    title: {
      es: "Cierre de gratitud y balance anual",
      "pt-BR": "Revisão de gratidão e balanço anual",
    },
    shortLabel: {
      es: "Balance anual",
      "pt-BR": "Balanço anual",
    },
    tactics: {
      es: [
        "Releer tus metas de 2027 y anotar los 5 mayores aprendizajes.",
        "Escribir tres logros concretos que no estaban planeados.",
        "Definir una sola palabra guía para comenzar 2028 con calma.",
      ],
      "pt-BR": [
        "Reler suas metas de 2027 e anotar os 5 maiores aprendizados.",
        "Registrar três conquistas reais que superaram o esperado.",
        "Escolher uma palavra guia para iniciar 2028 com serenidade.",
      ],
    },
    start_date: "2027-12-20",
  },
  {
    id: "tpl-wellbeing-unplug",
    area: "creativity",
    kind: "milestone",
    title: {
      es: "Jornada de retiro digital y calma",
      "pt-BR": "Dia de retiro digital e pausa",
    },
    shortLabel: {
      es: "Retiro digital",
      "pt-BR": "Retiro digital",
    },
    tactics: {
      es: [
        "Avisar con anticipación que estarás desconectado ese día.",
        "Planear caminata al aire libre, lectura y descanso sin agenda.",
        "Registrar en papel cómo te sientes al volver al ritmo diario.",
      ],
      "pt-BR": [
        "Avisar antes que você estará offline durante esse dia.",
        "Planejar caminhada ao ar livre, leitura e descanso sem pressa.",
        "Anotar no papel o que mais recarregou sua energia.",
      ],
    },
    start_date: "2027-05-15",
  },
] as const;

export function getTemplatesByArea(area: LifeArea): readonly GoalTemplate[] {
  return CURATED_GOAL_TEMPLATES.filter((t) => t.area === area);
}

export function getTemplateById(
  id: string | null | undefined
): GoalTemplate | undefined {
  if (!id) return undefined;
  return CURATED_GOAL_TEMPLATES.find((t) => t.id === id);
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
    rule_config: {
      ...(tpl.rule_config ?? {}),
      short_label: tpl.shortLabel[locale],
      template_id: tpl.id,
    },
  }));
}

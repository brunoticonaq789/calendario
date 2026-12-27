import type { Locale } from "@/models/schemas/common.schema";

/**
 * Curated year mottos (single line, <= 85 characters).
 * Covers enfoque, constancia, calma, expansión y cierre.
 */
export const YEAR_MOTTOS: Record<Locale, readonly string[]> = {
  es: [
    "Menos promesas, más constancia visible cada día de 2027.",
    "Enfoque claro, pasos pequeños y progreso real todo el año.",
    "Un año diseñado con intención, calma y disciplina sostenible.",
    "Priorizar lo esencial es multiplicar el valor de cada semana.",
    "Avanza con ritmo propio: sin prisa, pero sin pausas eternas.",
    "Expande tus capacidades con proyectos concretos y medibles.",
    "Cuida tu energía diaria; de ahí nace toda buena ejecución.",
    "Simplicidad en el plan, firmeza en los hábitos de cada mes.",
    "Cierra lo que empiezas antes de abrir un nuevo compromiso.",
    "Llega a diciembre orgulloso de lo que construiste con calma.",
  ],
  "pt-BR": [
    "Menos promessas, mais constância visível em cada dia de 2027.",
    "Foco claro, passos pequenos e progresso real o ano inteiro.",
    "Um ano desenhado com intenção, calma e disciplina sustentável.",
    "Priorizar o essencial multiplica o valor de cada semana.",
    "Avance no seu ritmo: sem pressa, mas sem paradas longas.",
    "Expanda suas capacidades com projetos concretos e reais.",
    "Cuide da energia diária; dela nasce toda boa execução.",
    "Simplicidade no plano, firmeza nos hábitos de cada mês.",
    "Conclua o que começou antes de abrir um novo compromisso.",
    "Chegue em dezembro orgulhoso do que construiu com calma.",
  ],
};

/**
 * Curated monthly phrases aligned to the annual rhythm:
 * Q1: kickoff/focus, Q2: consistency, Q3: recalibration, Q4: closing/celebration.
 * Every phrase is <= 85 characters (single line in PDF header strip).
 */
export const MONTHLY_QUOTES: Record<
  Locale,
  Record<string, readonly string[]>
> = {
  es: {
    "01": [
      "Enero: define tres prioridades reales y elimina el ruido.",
      "Empieza simple; la dirección importa más que la velocidad.",
      "Lo que agendas en enero marca el ritmo de todo tu 2027.",
    ],
    "02": [
      "Febrero: convierte la intención inicial en rutina concreta.",
      "Cuatro semanas exactas para demostrar que puedes sostener el paso.",
      "Protege tu energía diaria antes de añadir nuevos compromisos.",
    ],
    "03": [
      "Marzo: consolida tus hábitos base y cierra el Q1 con foco.",
      "Revisa tus avances sin juicio; ajusta lo que haga falta.",
      "La claridad llega cuando mides lo que realmente ejecutaste.",
    ],
    "04": [
      "Abril: la constancia silenciosa construye resultados duraderos.",
      "Vuelve a lo esencial y cumple tus bloques más importantes.",
      "Un paso firme cada semana supera cualquier arranque perfecto.",
    ],
    "05": [
      "Mayo: avanza incluso en los días de baja motivación.",
      "Pequeñas mejoras repetidas valen más que un esfuerzo aislado.",
      "Mantén visibles tus metas; lo que no miras se posterga.",
    ],
    "06": [
      "Junio: mitad de año. Celebra lo logrado y simplifica el resto.",
      "No necesitas hacerlo todo; necesitas terminar lo importante.",
      "Cierra el primer semestre con gratitud y un plan despejado.",
    ],
    "07": [
      "Julio: pausa breve, recalibra tu rumbo y renueva impulso.",
      "Descansar también es estrategia cuando buscas llegar lejos.",
      "¿Qué hábito merece toda tu atención en la segunda mitad?",
    ],
    "08": [
      "Agosto: recupera el ritmo y protege tus mañanas de enfoque.",
      "Descarta metas heredadas y apuesta por las que te mueven hoy.",
      "La disciplina amable sostiene el progreso sin agotarte.",
    ],
    "09": [
      "Septiembre: ordena tus proyectos antes de la recta final.",
      "Cierra pendientes pequeños para liberar espacio mental.",
      "Tu versión de diciembre agradecerá las decisiones de hoy.",
    ],
    "10": [
      "Octubre: entra al Q4 con energía concentrada en lo clave.",
      "Prioriza terminar lo abierto antes de empezar algo nuevo.",
      "Noventa días bien ejecutados pueden cambiar todo el año.",
    ],
    "11": [
      "Noviembre: empuja tus hitos finales con calma y precisión.",
      "Haz visible cada avance y agradece a quien te acompañó.",
      "No bajes el estándar ahora; falta muy poco para la meta.",
    ],
    "12": [
      "Diciembre: cierra ciclos, celebra tu constancia y descansa.",
      "Honra todo lo que construiste durante estos doce meses.",
      "Termina 2027 en paz y siembra el propósito para 2028.",
    ],
  },
  "pt-BR": {
    "01": [
      "Janeiro: defina três prioridades reais e elimine o ruído.",
      "Comece simples; a direção importa mais que a velocidade.",
      "O que entra na agenda em janeiro define o ritmo de 2027.",
    ],
    "02": [
      "Fevereiro: transforme a intenção inicial em rotina concreta.",
      "Um mês enxuto para provar que você sustenta o próprio ritmo.",
      "Proteja sua energia diária antes de assumir novos planos.",
    ],
    "03": [
      "Março: consolide seus hábitos base e feche o Q1 com foco.",
      "Revise o progresso sem culpa; ajuste o que for preciso.",
      "A clareza chega quando você mede o que realmente executou.",
    ],
    "04": [
      "Abril: a constância silenciosa gera resultados duradouros.",
      "Volte ao essencial e cumpra seus blocos mais importantes.",
      "Um passo firme por semana supera qualquer começo perfeito.",
    ],
    "05": [
      "Maio: avance mesmo nos dias de baixa motivação.",
      "Pequenas melhorias repetidas valem mais que picos isolados.",
      "Mantenha suas metas visíveis; o que some acaba adiado.",
    ],
    "06": [
      "Junho: metade do ano. Celebre vitórias e simplifique o resto.",
      "Você não precisa fazer tudo; precisa concluir o essencial.",
      "Feche o semestre com gratidão e foco renovado.",
    ],
    "07": [
      "Julho: pause, recalibre a rota e renove o fôlego.",
      "Descansar também faz parte da estratégia de longo prazo.",
      "Qual hábito merece toda a sua atenção neste semestre?",
    ],
    "08": [
      "Agosto: retome o ritmo e proteja suas manhãs de foco.",
      "Solte metas antigas e invista nas que fazem sentido hoje.",
      "Disciplina gentil sustenta o avanço sem esgotamento.",
    ],
    "09": [
      "Setembro: organize seus projetos antes da reta final.",
      "Conclua pendências curtas para liberar espaço mental.",
      "Sua versão de dezembro vai agradecer as escolhas de hoje.",
    ],
    "10": [
      "Outubro: entre no Q4 com energia concentrada no essencial.",
      "Priorize terminar o que começou antes de abrir novos ciclos.",
      "Noventa dias bem executados transformam o ano inteiro.",
    ],
    "11": [
      "Novembro: finalize seus marcos com calma e precisão.",
      "Torne cada avanço visível e reconheça quem ajudou você.",
      "Mantenha o padrão até o fim; a linha de chegada está perto.",
    ],
    "12": [
      "Dezembro: feche ciclos, celebre sua constância e descanse.",
      "Valorize tudo o que construiu ao longo destes doze meses.",
      "Encerre 2027 em paz e prepare o terreno para 2028.",
    ],
  },
};

export function getMonthKey(month: number): string {
  return String(month).padStart(2, "0");
}

export function getDefaultYearMotto(locale: Locale): string {
  return YEAR_MOTTOS[locale][0] as string;
}

export function getDefaultMonthlyQuote(locale: Locale, month: number): string {
  const key = getMonthKey(month);
  return MONTHLY_QUOTES[locale][key]?.[0] ?? "";
}

export function getNextQuote(
  options: readonly string[],
  current: string | undefined | null
): string {
  if (options.length === 0) return "";
  const idx = current ? options.indexOf(current) : -1;
  return options[(idx + 1) % options.length] as string;
}

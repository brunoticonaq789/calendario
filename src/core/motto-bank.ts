import type { Locale } from "@/models/schemas/common.schema";

export type MottoVerbKey =
    | "construir"
    | "ordenar"
    | "escalar"
    | "cuidar"
    | "ahorrar"
    | "enfocar"
    | "crear"
    | "cerrar"
    | "sanar"
    | "conectar";

export interface MottoEntry {
    readonly id: string;
    readonly verb: MottoVerbKey;
    readonly text: Record<Locale, string>;
}

export const MOTTO_VERBS: readonly {
    readonly key: MottoVerbKey;
    readonly label: Record<Locale, string>;
    readonly question: Record<Locale, string>;
}[] = [
    {
        key: "construir",
        label: { es: "Construir", "pt-BR": "Construir" },
        question: {
            es: "¿Qué base sólida quieres levantar en 2027?",
            "pt-BR": "Qual base sólida você quer erguer em 2027?",
        },
    },
    {
        key: "ordenar",
        label: { es: "Ordenar", "pt-BR": "Ordenar" },
        question: {
            es: "¿Qué caos o pendiente quieres despejar?",
            "pt-BR": "Qual bagunça ou pendência você quer limpar?",
        },
    },
    {
        key: "escalar",
        label: { es: "Escalar", "pt-BR": "Escalar" },
        question: {
            es: "¿Dónde buscas multiplicar impacto o ingresos?",
            "pt-BR": "Onde você busca multiplicar impacto ou renda?",
        },
    },
    {
        key: "cuidar",
        label: { es: "Cuidar", "pt-BR": "Cuidar" },
        question: {
            es: "¿Qué energía o vínculo necesita protección?",
            "pt-BR": "Qual energia ou vínculo precisa de proteção?",
        },
    },
    {
        key: "ahorrar",
        label: { es: "Ahorrar", "pt-BR": "Poupar" },
        question: {
            es: "¿Cómo quieres fortalecer tu tranquilidad financiera?",
            "pt-BR": "Como fortalecer sua tranquilidade financeira?",
        },
    },
    {
        key: "enfocar",
        label: { es: "Enfocar", "pt-BR": "Focar" },
        question: {
            es: "¿Qué distracciones vas a dejar fuera este año?",
            "pt-BR": "Quais distrações você vai deixar fora este ano?",
        },
    },
    {
        key: "crear",
        label: { es: "Crear", "pt-BR": "Criar" },
        question: {
            es: "¿Qué obra, producto o idea quieres ver nacer?",
            "pt-BR": "Qual obra, produto ou ideia quer ver nascer?",
        },
    },
    {
        key: "cerrar",
        label: { es: "Cerrar", "pt-BR": "Concluir" },
        question: {
            es: "¿Qué ciclos abiertos merecen un final limpio?",
            "pt-BR": "Quais ciclos abertos merecem um fechamento limpo?",
        },
    },
    {
        key: "sanar",
        label: { es: "Sanar", "pt-BR": "Equilibrar" },
        question: {
            es: "¿Qué ritmo necesitas recuperar sin culpa?",
            "pt-BR": "Qual ritmo você precisa retomar sem culpa?",
        },
    },
    {
        key: "conectar",
        label: { es: "Conectar", "pt-BR": "Conectar" },
        question: {
            es: "¿Con quién o con qué propósito quieres alinearte?",
            "pt-BR": "Com quem ou qual propósito quer se alinhar?",
        },
    },
] as const;

function buildBank(): readonly MottoEntry[] {
    const rows: Array<[MottoVerbKey, string, string]> = [
        // construir (6)
        ["construir", "Construyo hoy los cimientos de mi libertad en 2027.", "Construo hoje os alicerces da minha liberdade em 2027."],
        ["construir", "Un ladrillo firme cada semana vale más que un plan gigante.", "Um tijolo firme por semana vale mais que um plano gigante."],
        ["construir", "Levanto sistemas que sostienen mis metas sin agotarme.", "Ergo sistemas que sustentam minhas metas sem me esgotar."],
        ["construir", "Cada hábito repetido es una prueba de confianza en mí.", "Cada hábito repetido é uma prova de confiança em mim."],
        ["construir", "Construir con paciencia es el atajo más seguro del año.", "Construir com paciência é o atalho mais seguro do ano."],
        ["construir", "Dejo huella real con proyectos terminados, no borradores.", "Deixo marca real com projetos concluídos, não rascunhos."],

        // ordenar (6)
        ["ordenar", "Menos ruido mental, más estructura clara en cada mes.", "Menos ruído mental, mais estrutura clara em cada mês."],
        ["ordenar", "Ordeno mi agenda para que mis prioridades tengan lugar.", "Ordeno minha agenda para que minhas prioridades tenham espaço."],
        ["ordenar", "La claridad nace cuando decido qué no entra en 2027.", "A clareza nasce quando decido o que não entra em 2027."],
        ["ordenar", "Simplifico procesos para ganar tiempo de vida real.", "Simplifico processos para ganhar tempo de vida real."],
        ["ordenar", "Un espacio limpio afuera libera decisión adentro.", "Um espaço limpo fora libera decisão por dentro."],
        ["ordenar", "Organizar hoy es ahorrar fricción en diciembre.", "Organizar hoje é poupar atrito em dezembro."],

        // escalar (6)
        ["escalar", "Escalo lo que ya funciona con precisión y criterio.", "Escalo o que já funciona com precisão e critério."],
        ["escalar", "Multiplico resultados afinando mi ejecución semanal.", "Multiplico resultados refinando minha execução semanal."],
        ["escalar", "De ejecutor aislado a arquitecto de mejores sistemas.", "De executor isolado a arquiteto de sistemas melhores."],
        ["escalar", "Crezco en capacidad sin perder mi centro.", "Cresço em capacidade sem perder o meu centro."],
        ["escalar", "Apuesto por apuestas de alto impacto y bajo drama.", "Aposto em frentes de alto impacto e baixo drama."],
        ["escalar", "2027 es el año de elevar mi estándar con método.", "2027 é o ano de elevar meu padrão com método."],

        // cuidar (6)
        ["cuidar", "Cuido mi cuerpo y mi mente como infraestructura crítica.", "Cuido do corpo e da mente como infraestrutura crítica."],
        ["cuidar", "Protejo mis horas de descanso como si fueran citas clave.", "Protejo minhas horas de descanso como compromissos-chave."],
        ["cuidar", "La mejor versión de mi trabajo nace de mi paz.", "A melhor versão do meu trabalho nasce da minha paz."],
        ["cuidar", "Digo sí a lo que nutre y no a lo que drena.", "Digo sim ao que nutre e não ao que drena."],
        ["cuidar", "Presencia plena con quienes amo, sin prisa.", "Presença plena com quem eu amo, sem pressa."],
        ["cuidar", "Sostener el ritmo también exige saber frenar.", "Sustentar o ritmo também exige saber frear."],

        // ahorrar (6)
        ["ahorrar", "Pagarme primero convierte cada mes en tranquilidad.", "Pagar-me primeiro transforma cada mês em tranquilidade."],
        ["ahorrar", "Presupuesto con intención para vivir sin sobresaltos.", "Orçamento com intenção para viver sem sustos."],
        ["ahorrar", "Cada meta financiera empieza con un registro honesto.", "Toda meta financeira começa com um registro honesto."],
        ["ahorrar", "Construyo reserva hoy para elegir mañana con libertad.", "Construo reserva hoje para escolher amanhã com liberdade."],
        ["ahorrar", "Gasto menos en impulso y más en futuro tangible.", "Gasto menos por impulso e mais em futuro tangível."],
        ["ahorrar", "Claridad en números, calma en decisiones.", "Clareza nos números, calma nas decisões."],

        // enfocar (6)
        ["enfocar", "Tres prioridades reales bastan para transformar 2027.", "Três prioridades reais bastam para transformar 2027."],
        ["enfocar", "Foco profundo en las mañanas; el resto se acomoda.", "Foco profundo nas manhãs; o resto se ajusta."],
        ["enfocar", "Termino lo importante antes de perseguir lo brillante.", "Concluo o essencial antes de perseguir o brilhante."],
        ["enfocar", "Menos pestañas abiertas, más avance medible.", "Menos abas abertas, mais avanço mensurável."],
        ["enfocar", "Mi atención es mi moneda más valiosa este año.", "Minha atenção é a moeda mais valiosa deste ano."],
        ["enfocar", "Dirección firme incluso cuando el clima cambia.", "Direção firme mesmo quando o cenário muda."],

        // crear (6)
        ["crear", "Publico, pruebo y mejoro: hecho supera a perfecto.", "Publico, testo e melho: feito supera o perfeito."],
        ["crear", "Reservo espacio semanal para crear sin urgencias.", "Reservo espaço semanal para criar sem urgências."],
        ["crear", "Transformo ideas sueltas en entregables vivos.", "Transformo ideias soltas em entregas vivas."],
        ["crear", "Creatividad con disciplina es arte que perdura.", "Criatividade com disciplina é arte que permanece."],
        ["crear", "En 2027 no solo consumo: también diseño.", "Em 2027 não só consumo: também desenho."],
        ["crear", "Cada boceto me acerca a la obra final.", "Cada rascunho me aproxima da obra final."],

        // cerrar (6)
        ["cerrar", "Cierro ciclos pendientes para abrir 2027 liviano.", "Encerro ciclos pendentes para abrir 2027 leve."],
        ["cerrar", "Finalizar también es una forma de celebrar.", "Concluir também é uma forma de celebrar."],
        ["cerrar", "Suelto metas que ya no representan quién soy.", "Solto metas que já não representam quem eu sou."],
        ["cerrar", "Cierres limpios, comienzos con energía intacta.", "Fechamentos limpos, recomeços com energia intacta."],
        ["cerrar", "Mido lo cumplido y honro el aprendizaje.", "Meço o que cumpri e honro o aprendizado."],
        ["cerrar", "Llego a fin de año con cuentas claras.", "Chego ao fim do ano com contas claras."],

        // sanar (6)
        ["sanar", "Avanzo sin culpa; el progreso no es una línea recta.", "Avanço sem culpa; o progresso não é uma linha reta."],
        ["sanar", "Reemplazo la autoexigencia rígida por constancia amable.", "Troco a cobrança rígida por constância gentil."],
        ["sanar", "Reparo rutinas rotas sin abandonar el camino.", "Retomo rotinas quebradas sem abandonar o caminho."],
        ["sanar", "Respiro hondo, suelto el control excesivo y actúo.", "Respiro fundo, solto o controle excessivo e ajo."],
        ["sanar", "Equilibrio real entre ambición y humanidad.", "Equilíbrio real entre ambição e humanidade."],
        ["sanar", "Cada mes es una nueva oportunidad de recalibrar.", "Todo mês é uma nova chance de recalibrar."],

        // conectar (6)
        ["conectar", "Cultivo relaciones que suman verdad y apoyo.", "Cultivo relações que somam verdade e apoio."],
        ["conectar", "Alineo mi trabajo diario con el propósito que me mueve.", "Alinho meu trabalho diário ao propósito que me move."],
        ["conectar", "Escucho más, prometo menos y cumplo lo dicho.", "Escuto mais, prometo menos e cumpro o que digo."],
        ["conectar", "Comparto mis avances con mi círculo de confianza.", "Compartilho meus avanços com meu círculo de confiança."],
        ["conectar", "Lidero con ejemplo antes que con discursos.", "Lidero pelo exemplo antes do discurso."],
        ["conectar", "2027 también se mide en momentos compartidos.", "2027 também se mede em momentos compartilhados."],
    ];

    return rows.map(([verb, es, pt], idx) => ({
        id: `motto-${String(idx + 1).padStart(2, "0")}`,
        verb,
        text: { es, "pt-BR": pt },
    }));
}

export const MOTTO_BANK: readonly MottoEntry[] = buildBank();

export function filterMottos(params: {
    locale: Locale;
    verb?: MottoVerbKey | "all";
    query?: string;
}): readonly MottoEntry[] {
    const verb = params.verb ?? "all";
    const q = (params.query ?? "").trim().toLowerCase();

    return MOTTO_BANK.filter((entry) => {
        if (verb !== "all" && entry.verb !== verb) return false;
        if (!q) return true;
        const text = entry.text[params.locale].toLowerCase();
        return text.includes(q) || entry.verb.includes(q);
    });
}
import { getTranslations } from "next-intl/server";
import { PRINT_PALETTES } from "@/core/palettes";
import { Link } from "@/i18n/navigation";
import { LIFE_AREAS, type Locale } from "@/models/schemas/common.schema";

export interface LandingViewProps {
  locale: Locale;
}

const PACK_ITEMS_ES = [
  {
    code: "01",
    title: "Herramienta Web Personalizada",
    desc: "Crea tu calendario desde el navegador con tu nombre y metas en minutos.",
  },
  {
    code: "02",
    title: "Póster Anual 2027 (A3)",
    desc: "Todo el año de un vistazo para pared o escritorio sin perder el foco.",
  },
  {
    code: "03",
    title: "Pack 12 Hojas Mensuales",
    desc: "Carta o A4 a tu elección, con inicio de semana en lunes o domingo.",
  },
  {
    code: "04",
    title: "Código por Áreas de Vida",
    desc: "Color + símbolo geométrico para distinguir metas incluso en escala de grises.",
  },
  {
    code: "05",
    title: "Sistema Anti-Saturación",
    desc: "Hitos, hábitos y fases trimestrales para mantener casillas limpias.",
  },
  {
    code: "06",
    title: "Plantillas y QR de Reimpresión",
    desc: "Arranca sin hoja en blanco y vuelve a abrir tu diseño cuando lo necesites.",
  },
];

const PACK_ITEMS_PT = [
  {
    code: "01",
    title: "Ferramenta Web Personalizada",
    desc: "Monte seu calendário no navegador com seu nome e metas em minutos.",
  },
  {
    code: "02",
    title: "Pôster Anual 2027 (A3)",
    desc: "O ano inteiro em um olhar para parede ou mesa sem perder o foco.",
  },
  {
    code: "03",
    title: "Pack 12 Folhas Mensais",
    desc: "Carta ou A4 à sua escolha, com semana começando na segunda ou domingo.",
  },
  {
    code: "04",
    title: "Código por Áreas da Vida",
    desc: "Cor + símbolo geométrico legível até mesmo em escala de cinza.",
  },
  {
    code: "05",
    title: "Sistema Anti-Saturação",
    desc: "Marcos, hábitos e fases trimestrais para manter os dias limpos.",
  },
  {
    code: "06",
    title: "Modelos e QR de Reimpressão",
    desc: "Comece sem folha em branco e reabra seu layout quando quiser.",
  },
];

export async function LandingView({ locale }: LandingViewProps) {
  const t = await getTranslations({ locale, namespace: "landing" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const tAreas = await getTranslations({ locale, namespace: "areas" });
  const palette = PRINT_PALETTES.esmeralda_editorial;
  const isPt = locale === "pt-BR";
  const packItems = isPt ? PACK_ITEMS_PT : PACK_ITEMS_ES;

  const ui = {
    topBar: isPt
      ? "Produto 100% digital · Acesso imediato à ferramenta web e PDFs vetoriais"
      : "Producto 100% digital · Acceso inmediato a la herramienta web y PDFs vectoriales",
    kicker: isPt
      ? "Ferramenta Web + Pack Imprimível"
      : "Herramienta Web + Pack Imprimible",
    h1Prefix: isPt ? "Quantas metas de janeiro sobrevivem a " : "¿Cuántas metas de enero sobreviven a ",
    h1Highlight: isPt ? "fevereiro?" : "febrero?",
    lead: isPt
      ? "Quase nunca é falta de disciplina: é anotar tudo em uma nota esquecida. Transforme seus propósitos em um mapa visual diário."
      : "Casi nunca es falta de disciplina: es anotarlo en una nota olvidada. Convierte tus propósitos en un mapa visual diario.",
    checks: isPt
      ? [
        "Monte seu calendário personalizado em minutos no navegador.",
        "Baixe pronto para imprimir a cores com nitidez profissional.",
        "Sem instalar nada, adaptado às suas áreas de vida.",
      ]
      : [
        "Crea tu calendario personalizado en minutos desde tu navegador.",
        "Descárgalo listo para imprimir a todo color con nitidez profesional.",
        "Sin instalar nada, adaptado a tus áreas de vida.",
      ],
    ctaMain: isPt ? "Criar Meu Calendário 2027" : "Crear Mi Calendario 2027",
    ctaSub: isPt
      ? "Pagamento único · Acesso imediato · Garantia Hotmart"
      : "Pago único · Acceso inmediato · Garantía Hotmart",
    photoCaption: isPt ? "Formato A3 · 12 Meses" : "Formato A3 · 12 Meses",
    photoBadge: isPt ? "Vetorial 300 DPI" : "Vectorial 300 DPI",
    whyTitle: isPt
      ? "Por que falham os propósitos de ano novo?"
      : "¿Por qué fallan los propósitos de año nuevo?",
    whyDesc: isPt
      ? "O que está fora da vista sai da mente. Seu cérebro precisa de um lembrete ambiental claro — não de mais uma aba fechada."
      : "Lo que está fuera de la vista sale de la mente. Tu cerebro necesita un recordatorio ambiental claro, no otra pestaña cerrada.",
    packTitle: isPt ? "O que inclui o seu Pack 2027?" : "¿Qué incluye tu Pack 2027?",
    stepsTitle: isPt ? "Como funciona em 3 passos" : "Cómo funciona en 3 pasos",
    steps: isPt
      ? [
        { n: "01", title: "Insira seus dados", desc: "Escreva seu nome e metas manualmente ou use modelos prontos." },
        { n: "02", title: "Pré-visualize seu ano", desc: "Ajuste áreas, cores e início da semana na prévia real." },
        { n: "03", title: "Baixe e imprima", desc: "PDFs vetoriais sem marca d'água prontos para casa ou gráfica." },
      ]
      : [
        { n: "01", title: "Ingresa tus datos", desc: "Escribe tu nombre y metas a mano o parte de plantillas listas." },
        { n: "02", title: "Previsualiza tu año", desc: "Ajusta áreas, colores e inicio de semana en la vista real." },
        { n: "03", title: "Descarga e imprime", desc: "PDFs vectoriales sin marca de agua listos para casa o imprenta." },
      ],
    offerTitle: isPt
      ? "Comece a desenhar o seu 2027 hoje"
      : "Comienza a diseñar tu 2027 hoy",
    offerNote: isPt
      ? "Importante: produto digital (não inclui envio físico de itens impressos)."
      : "Importante: producto digital (no incluye envío físico de piezas impresas).",
  };

  return (
    <div className="min-h-screen bg-[#f6f3ec] text-neutral-900">
      {/* Cinta superior */}
      <div className="bg-[#041819] px-4 py-2 text-center text-xs font-medium text-emerald-200">
        {ui.topBar}
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-950/15 bg-[#062324]/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white ring-1 ring-white/20"
              style={{ backgroundColor: palette.headerBg }}
            >
              27
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight">
                {tCommon("brand")}
              </span>
              <span className="block text-[11px] text-emerald-200/75">
                {isPt ? "Edição 2027" : "Edición 2027"}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              locale={isPt ? "es" : "pt-BR"}
              className="rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              {tCommon("switchLanguage")}
            </Link>
            <Link
              href="/crear"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-[#041819] transition hover:bg-emerald-400 sm:text-sm"
            >
              {ui.ctaMain}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero con imagen real integrada */}
      <section className="bg-gradient-to-br from-[#062324] via-[#0b4f3a] to-[#06382b] text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-100">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {ui.kicker}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.08]">
              {ui.h1Prefix}
              <span className="text-emerald-300">{ui.h1Highlight}</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
              {ui.lead}
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-emerald-50/95">
              {ui.checks.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-xs font-bold text-emerald-300">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <Link
                href="/crear"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-400 px-7 py-3.5 text-sm font-extrabold text-[#041819] shadow-md transition hover:bg-emerald-300 sm:text-base"
              >
                {ui.ctaMain} →
              </Link>
              <span className="text-xs text-emerald-100/75 sm:ml-2">
                {ui.ctaSub}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#041819] p-3 shadow-2xl">
              <div className="overflow-hidden rounded-xl bg-[#f6f3ec]">
                <img
                  src="/images/hero-calendar-2027.jpg"
                  alt="Calendario personalizado Metas 2027"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1 text-xs text-emerald-100/85">
                <span>{ui.photoCaption}</span>
                <span className="font-semibold text-emerald-300">
                  {ui.photoBadge}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problema + Áreas */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            {ui.whyTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
            {ui.whyDesc}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {LIFE_AREAS.map((area) => (
            <span
              key={area}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 shadow-2xs"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: palette.areas[area].color }}
              />
              {tAreas(area)}
            </span>
          ))}
        </div>
      </section>

      {/* Pack 2027 */}
      <section className="border-y border-neutral-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-emerald-800">
            {t("kicker")}
          </p>
          <h2 className="mt-2 text-center text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            {ui.packTitle}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {packItems.map((item) => (
              <div
                key={item.code}
                className="rounded-2xl border border-neutral-200/90 bg-[#faf9f5] p-6 transition hover:border-emerald-700/40"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-xs font-bold text-white">
                  {item.code}
                </span>
                <h3 className="mt-4 text-base font-bold text-neutral-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-center text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          {ui.stepsTitle}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {ui.steps.map((s) => (
            <div
              key={s.n}
              className="rounded-2xl border border-neutral-200 bg-white p-6"
            >
              <span className="text-2xl font-black text-emerald-800">
                {s.n}
              </span>
              <h3 className="mt-2 text-lg font-bold text-neutral-900">
                {s.title}
              </h3>
              <p className="mt-2 text-sm text-neutral-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Oferta final */}
      <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-[#062324] p-8 text-center text-white shadow-xl sm:p-12">
          <h2 className="text-2xl font-bold sm:text-4xl">{ui.offerTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-emerald-100/80">
            {t("subheadline")}
          </p>
          <div className="mt-7">
            <Link
              href="/crear"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-400 px-8 py-4 text-sm font-extrabold text-[#041819] transition hover:bg-emerald-300 sm:text-base"
            >
              {ui.ctaMain} →
            </Link>
          </div>
          <p className="mt-4 text-xs text-emerald-200/70">{ui.offerNote}</p>
        </div>
      </section>

      <footer className="border-t border-neutral-200 bg-white py-6 text-center text-xs text-neutral-500">
        {t("footer")}
      </footer>
    </div>
  );
}
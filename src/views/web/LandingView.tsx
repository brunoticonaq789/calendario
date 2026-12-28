import { getTranslations } from "next-intl/server";
import { COSMIC_AREA_VISUALS, PRINT_PALETTES } from "@/core/palettes";
import { Link } from "@/i18n/navigation";
import { LIFE_AREAS, type Locale } from "@/models/schemas/common.schema";
import { LandingScrollStage } from "@/views/web/LandingScrollStage";

export interface LandingViewProps {
  locale: Locale;
}

const PACK_ITEMS_ES = [
  {
    code: "01",
    title: "Herramienta Web Personalizada",
    desc: "Crea tu calendario desde el navegador con tu nombre, metas y monedas en minutos.",
  },
  {
    code: "02",
    title: "Libro de Metas Personalizado (Extra)",
    desc: "Guía editorial con tus áreas, importes financieros y recomendaciones prácticas para sostener el año.",
  },
  {
    code: "03",
    title: "Póster Anual 2027 (A3)",
    desc: "Todo el año de un vistazo para pared o escritorio sin perder el foco.",
  },
  {
    code: "04",
    title: "Pack 12 Hojas Mensuales",
    desc: "Carta o A4 a tu elección, con inicio de semana en lunes o domingo y micro-badges.",
  },
  {
    code: "05",
    title: "Hexágonos y Código por Áreas",
    desc: "Color + símbolo geométrico para distinguir metas incluso en escala de grises.",
  },
  {
    code: "06",
    title: "Sistema Anti-Saturación y QR",
    desc: "Hitos, hábitos y fases trimestrales más QR para reimprimir cuando quieras.",
  },
];

const PACK_ITEMS_PT = [
  {
    code: "01",
    title: "Ferramenta Web Personalizada",
    desc: "Monte seu calendário no navegador com nome, metas e moedas em minutos.",
  },
  {
    code: "02",
    title: "Livro de Metas Personalizado (Extra)",
    desc: "Guia editorial com suas áreas, valores financeiros e recomendações práticas para o ano.",
  },
  {
    code: "03",
    title: "Pôster Anual 2027 (A3)",
    desc: "O ano inteiro em um olhar para parede ou mesa sem perder o foco.",
  },
  {
    code: "04",
    title: "Pack 12 Folhas Mensais",
    desc: "Carta ou A4 à sua escolha, com semana começando na segunda ou domingo e micro-badges.",
  },
  {
    code: "05",
    title: "Hexágonos e Código por Áreas",
    desc: "Cor + símbolo geométrico legível até mesmo em escala de cinza.",
  },
  {
    code: "06",
    title: "Sistema Anti-Saturação e QR",
    desc: "Marcos, hábitos e fases trimestrais mais QR para reimprimir quando quiser.",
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
      ? "Produto 100% digital · Calendário + Livro de Metas Personalizado em PDF"
      : "Producto 100% digital · Calendario + Libro de Metas Personalizado en PDF",
    kicker: isPt
      ? "Ferramenta Web + Livro Personalizado + Pack Imprimível"
      : "Herramienta Web + Libro Personalizado + Pack Imprimible",
    h1Prefix: isPt
      ? "Quantas metas de janeiro sobrevivem a "
      : "¿Cuántas metas de enero sobreviven a ",
    h1Highlight: isPt ? "fevereiro?" : "febrero?",
    lead: isPt
      ? "Não é só um calendário na parede: você cria seu mapa 2027 e recebe um livro de metas personalizado com recomendações para não travar no meio do caminho."
      : "No es solo un calendario en la pared: armas tu mapa 2027 y recibes un libro de metas personalizado con recomendaciones para no soltarlo a mitad de año.",
    checks: isPt
      ? [
        "Calendário visual 2027 + livro personalizado com recomendações por área.",
        "PDFs prontos para imprimir a cores com nitidez profissional.",
        "Sem instalar nada, adaptado ao seu ritmo e idioma.",
      ]
      : [
        "Calendario visual 2027 + libro personalizado con recomendaciones por área.",
        "PDFs listos para imprimir a todo color con nitidez profesional.",
        "Sin instalar nada, adaptado a tu ritmo e idioma.",
      ],
    ctaMain: isPt ? "Criar Meu Calendário e Livro" : "Crear Mi Calendario y Libro",
    ctaSub: isPt
      ? "Pagamento único · Acesso imediato · Garantia Hotmart"
      : "Pago único · Acceso inmediato · Garantía Hotmart",
    photoCaption: isPt ? "Formato A3 + Livro 2027" : "Formato A3 + Libro 2027",
    photoBadge: isPt ? "Vetorial 300 DPI" : "Vectorial 300 DPI",
    bookTag: isPt ? "O EXTRA QUE FAZ A DIFERENÇA" : "EL EXTRA QUE CAMBIA EL JUEGO",
    bookTitle: isPt
      ? "Um livro de metas feito sob medida — com recomendações reais"
      : "Un libro de metas a tu medida — con recomendaciones reales",
    bookDesc: isPt
      ? "Enquanto o calendário mantém o foco diário na parede, o livro aprofunda o porquê: desdobra prioridades, sugere próximos passos e dá ajustes práticos quando a rotina aperta."
      : "Mientras el calendario sostiene el foco diario en la pared, el libro baja a tierra el cómo: ordena prioridades, sugiere pasos concretos y te da ajustes cuando la semana se complica.",
    bookBullets: isPt
      ? [
        "Leitura guiada alinhada às metas que você gerou.",
        "Recomendações de ritmo, revisão mensal e plano B.",
        "Formato limpo para ler no tablet ou imprimir como caderno.",
      ]
      : [
        "Lectura guiada alineada a las metas que creaste.",
        "Recomendaciones de ritmo, revisión mensual y plan B.",
        "Formato limpio para leer en tablet o imprimir como cuadernillo.",
      ],
    whyTitle: isPt
      ? "Por que falham os propósitos de ano novo?"
      : "¿Por qué fallan los propósitos de año nuevo?",
    whyDesc: isPt
      ? "O que está fora da vista sai da mente. Seu cérebro precisa de um lembrete ambiental claro e de um guia para executar."
      : "Lo que está fuera de la vista sale de la mente. Tu cerebro necesita un recordatorio visible y una guía para ejecutar.",
    packTitle: isPt ? "O que inclui o seu Pack 2027?" : "¿Qué incluye tu Pack 2027?",
    stepsTitle: isPt ? "Como funciona em 3 passos" : "Cómo funciona en 3 pasos",
    steps: isPt
      ? [
        { n: "01", title: "Insira seus dados", desc: "Escolha seu lema, áreas e metas ou use modelos prontos." },
        { n: "02", title: "Pré-visualize seu ano", desc: "Valide metas da IA, hexágonos e o livro de recomendações." },
        { n: "03", title: "Baixe e imprima", desc: "Após confirmação do pagamento, baixe os PDFs sem marca d'água." },
      ]
      : [
        { n: "01", title: "Ingresa tus datos", desc: "Elige tu lema, áreas y metas o parte de plantillas listas." },
        { n: "02", title: "Previsualiza tu año", desc: "Valida metas IA, hexágonos y el libro de recomendaciones." },
        { n: "03", title: "Descarga e imprime", desc: "Tras confirmar el pago, descarga los PDFs sin marca de agua." },
      ],
    offerTitle: isPt
      ? "Monte seu Calendário + Livro 2027 hoje"
      : "Arma tu Calendario + Libro 2027 hoy",
    offerNote: isPt
      ? "Importante: produto digital (não inclui envio físico de itens impressos)."
      : "Importante: producto digital (no incluye envío físico de piezas impresas).",
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#050919] text-slate-100">
      {/* Fondo cósmico multicapa (solo web; el PDF mantiene paleta clara) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 12%, rgba(56, 189, 248, 0.22), transparent 36%), radial-gradient(circle at 82% 24%, rgba(139, 92, 246, 0.22), transparent 40%), radial-gradient(circle at 50% 85%, rgba(16, 185, 129, 0.14), transparent 45%), linear-gradient(180deg, #050919 0%, #091330 52%, #050919 100%)",
        }}
      />

      <div className="relative z-10">
        <div className="border-b border-cyan-400/15 bg-[#040814]/90 px-4 py-2 text-center text-xs font-medium text-cyan-200">
          {ui.topBar}
        </div>

        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060d24]/85 text-white backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white ring-1 ring-cyan-300/35"
                style={{ backgroundColor: palette.headerBg }}
              >
                27
              </span>
              <div className="leading-tight">
                <span className="block text-sm font-bold tracking-tight">
                  {tCommon("brand")}
                </span>
                <span className="block text-[11px] text-cyan-200/75">
                  {isPt ? "Edição 2027 · Universo" : "Edición 2027 · Universo"}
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
                className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold text-[#041024] transition hover:bg-cyan-300 sm:text-sm"
              >
                {ui.ctaMain}
              </Link>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-semibold text-cyan-100">
                <span className="h-2 w-2 rounded-full bg-cyan-300" />
                {ui.kicker}
              </span>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
                {ui.h1Prefix}
                <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-violet-300 bg-clip-text text-transparent">
                  {ui.h1Highlight}
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {ui.lead}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-100">
                {ui.checks.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-xs font-bold text-cyan-300">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Link
                  href="/crear"
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-7 py-3.5 text-sm font-extrabold text-[#041024] shadow-[0_0_30px_rgba(34,211,238,0.3)] transition hover:brightness-105 sm:text-base"
                >
                  {ui.ctaMain} →
                </Link>
                <span className="text-xs text-slate-300 sm:ml-2">
                  {ui.ctaSub}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-cyan-300/25 bg-[#0a1433]/90 p-3 shadow-[0_0_50px_rgba(56,189,248,0.16)]">
                <div className="overflow-hidden rounded-xl bg-[#f6f3ec]">
                  <img
                    src="/images/hero-calendar-2027.jpg"
                    alt="Calendario personalizado y libro de metas 2027"
                    className="aspect-[4/5] w-full object-cover object-top"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between px-1 text-xs text-slate-200">
                  <span>{ui.photoCaption}</span>
                  <span className="font-semibold text-cyan-300">
                    {ui.photoBadge}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scrollytelling: calendario desarmado por meses en scroll */}
        <LandingScrollStage locale={locale} />

        {/* Extra editorial: Libro personalizado con recomendaciones */}
        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-violet-300/25 bg-[#0b1536]/85 p-7 shadow-xl backdrop-blur-xl lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-6">
              <span className="inline-block rounded-full border border-violet-300/35 bg-violet-400/15 px-3 py-1 text-xs font-bold tracking-wide text-violet-200">
                {ui.bookTag}
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {ui.bookTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {ui.bookDesc}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-100">
                {ui.bookBullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-300" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-md border border-emerald-300/30 bg-emerald-400/15 px-2.5 py-1 text-emerald-200">
                  {isPt ? "PDF Extra · Recomendações" : "PDF Extra · Recomendaciones"}
                </span>
                <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-slate-200">
                  {isPt ? "Revisão mensal + Plano B" : "Revisión mensual + Plan B"}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <figure className="overflow-hidden rounded-2xl border border-white/15 bg-[#070f26] p-3 shadow-2xl">
                <div className="overflow-hidden rounded-xl">
                  <img
                    src="/images/book-goals-2027.jpg"
                    alt={
                      isPt
                        ? "Livro de metas personalizado 2027 com recomendações"
                        : "Libro de metas personalizado 2027 con recomendaciones"
                    }
                    className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-[1.02]"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between px-1 text-xs text-slate-300">
                  <span>
                    {isPt
                      ? "Caderno editorial com recomendações por área"
                      : "Cuadernillo editorial con recomendaciones por área"}
                  </span>
                  <span className="font-semibold text-cyan-300">
                    {isPt ? "Pronto p/ imprimir" : "Listo p/ imprimir"}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Problema + 6 Áreas */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {ui.whyTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {ui.whyDesc}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            {LIFE_AREAS.map((area) => {
              const cosmic = COSMIC_AREA_VISUALS[area];
              return (
                <span
                  key={area}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b1536]/80 px-4 py-1.5 text-xs font-semibold text-slate-100"
                  style={{ boxShadow: `0 0 18px ${cosmic.fillApproved}` }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cosmic.glow }}
                  />
                  {tAreas(area)}
                </span>
              );
            })}
          </div>
        </section>

        {/* Pack 2027 */}
        <section className="border-y border-white/10 bg-[#071028]/70 py-16 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-cyan-300">
              {t("kicker")}
            </p>
            <h2 className="mt-2 text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {ui.packTitle}
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {packItems.map((item) => (
                <div
                  key={item.code}
                  className="rounded-2xl border border-white/12 bg-[#0c183b]/90 p-6 transition hover:border-cyan-300/45"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/15 text-xs font-bold text-cyan-200 ring-1 ring-cyan-300/30">
                    {item.code}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cómo funciona */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {ui.stepsTitle}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {ui.steps.map((s) => (
              <div
                key={s.n}
                className="rounded-2xl border border-white/12 bg-[#0b1536]/80 p-6"
              >
                <span className="text-2xl font-black text-cyan-300">
                  {s.n}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-slate-300">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Oferta final */}
        <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
          <div className="rounded-3xl border border-cyan-300/30 bg-gradient-to-br from-[#0b1d45] via-[#0d2a4a] to-[#081530] p-8 text-center text-white shadow-[0_0_60px_rgba(34,211,238,0.14)] sm:p-12">
            <h2 className="text-2xl font-bold sm:text-4xl">{ui.offerTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-200">
              {t("subheadline")}
            </p>
            <div className="mt-7">
              <Link
                href="/crear"
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-8 py-4 text-sm font-extrabold text-[#041024] transition hover:brightness-105 sm:text-base"
              >
                {ui.ctaMain} →
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-300">{ui.offerNote}</p>
          </div>
        </section>

        <footer className="border-t border-white/10 bg-[#040814] py-6 text-center text-xs text-slate-400">
          {t("footer")}
        </footer>
      </div>
    </div>
  );
}
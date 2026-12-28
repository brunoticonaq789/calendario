"use client";

import { useState } from "react";
import type { Locale } from "@/models/schemas/common.schema";

export interface LandingScrollStageProps {
    locale: Locale;
}

const MONTHS_ES = [
    "ENE", "FEB", "MAR", "ABR", "MAY", "JUN",
    "JUL", "AGO", "SEP", "OCT", "NOV", "DIC",
] as const;

const MONTHS_PT = [
    "JAN", "FEV", "MAR", "ABR", "MAI", "JUN",
    "JUL", "AGO", "SET", "OUT", "NOV", "DEZ",
] as const;

const AREA_DOTS = [
    { color: "#34D399", labelEs: "Salud", labelPt: "Saúde" },
    { color: "#FBBF24", labelEs: "Finanzas", labelPt: "Finanças" },
    { color: "#38BDF8", labelEs: "Carrera", labelPt: "Carreira" },
    { color: "#FB7185", labelEs: "Vínculos", labelPt: "Vínculos" },
    { color: "#A78BFA", labelEs: "Crecimiento", labelPt: "Crescimento" },
    { color: "#22D3EE", labelEs: "Creatividad", labelPt: "Criatividade" },
] as const;

export function LandingScrollStage({ locale }: LandingScrollStageProps) {
    const [activeMonth, setActiveMonth] = useState<number | null>(null);
    const isPt = locale === "pt-BR";
    const months = isPt ? MONTHS_PT : MONTHS_ES;

    const sectionTitle = isPt
        ? "12 folhas mensais + Livro Extra alinhados"
        : "12 hojas mensuales + Libro Extra alineados";

    const sectionDesc = isPt
        ? "Toque em um mês para inspecionar o encaixe de hábitos, fases e micro-badges financeiros sem travar a rolagem."
        : "Toca un mes para inspeccionar el encaje de hábitos, fases y micro-badges financieros sin trabar el scroll.";

    return (
        <section
            aria-label={
                isPt
                    ? "Prévia interativa do calendário por meses"
                    : "Vista previa interactiva del calendario por meses"
            }
            className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6"
        >
            <div className="rounded-3xl border border-cyan-300/20 bg-[#09122b]/80 p-5 shadow-[0_0_60px_rgba(34,211,238,0.08)] backdrop-blur-xl sm:p-8">
                <div className="border-b border-white/10 pb-5">
                    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-cyan-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                        {isPt ? "Mapa anual 2027" : "Mapa anual 2027"}
                    </span>
                    <h2 className="mt-3 text-xl font-bold text-white sm:text-3xl">
                        {sectionTitle}
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-xs text-slate-300 sm:text-sm">
                        {sectionDesc}
                    </p>
                </div>

                {/* Grilla estática de 12 meses + tarjeta del libro */}
                <div className="mt-7 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:col-span-8">
                        {months.map((label, idx) => {
                            const isSelected = activeMonth === idx;
                            const dot = AREA_DOTS[idx % AREA_DOTS.length] ?? AREA_DOTS[0];

                            return (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => setActiveMonth(isSelected ? null : idx)}
                                    className={`group relative overflow-hidden rounded-xl border p-3 text-left transition duration-150 ${isSelected
                                            ? "border-cyan-300 bg-cyan-950/70 shadow-[0_0_24px_rgba(34,211,238,0.22)]"
                                            : "border-white/15 bg-[#0d1b3e]/90 hover:border-cyan-300/50"
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-bold tracking-wider text-white">
                                            {label}
                                        </span>
                                        <span
                                            className="h-2 w-2 rounded-full"
                                            style={{ backgroundColor: dot.color }}
                                        />
                                    </div>
                                    <div className="mt-2.5 grid grid-cols-7 gap-0.5 opacity-60">
                                        {Array.from({ length: 14 }).map((_, cellIdx) => (
                                            <span
                                                key={cellIdx}
                                                className="h-1 rounded-[1px] bg-slate-300/50"
                                            />
                                        ))}
                                    </div>
                                    <span className="mt-2 block text-[10px] text-slate-300">
                                        {idx === 1
                                            ? isPt
                                                ? "R$ / Bs badge"
                                                : "Badge Bs / $"
                                            : isPt
                                                ? dot.labelPt
                                                : dot.labelEs}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="rounded-2xl border border-violet-300/25 bg-gradient-to-b from-[#131d47] to-[#091026] p-4 shadow-xl lg:col-span-4">
                        <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold uppercase tracking-wider text-violet-200">
                                {isPt ? "Livro Extra 2027" : "Libro Extra 2027"}
                            </span>
                            <span className="rounded bg-emerald-400/20 px-2 py-0.5 font-semibold text-emerald-200">
                                PDF
                            </span>
                        </div>

                        <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
                            <img
                                src="/images/book-goals-2027.jpg"
                                alt={
                                    isPt
                                        ? "Livro de metas personalizado com recomendações"
                                        : "Libro de metas personalizado con recomendaciones"
                                }
                                className="aspect-[4/3] w-full object-cover"
                            />
                        </div>

                        <p className="mt-3 text-sm font-bold text-white">
                            {activeMonth !== null
                                ? isPt
                                    ? `Foco em ${months[activeMonth]} + Recomendações`
                                    : `Foco en ${months[activeMonth]} + Recomendaciones`
                                : isPt
                                    ? "Recomendações por área + Plano B"
                                    : "Recomendaciones por área + Plan B"}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                            {isPt
                                ? "Cada meta ganha táticas, primeiros passos e ajuste mensal sem depender de memória."
                                : "Cada meta recibe tácticas, primeros pasos y ajuste mensual sin depender de tu memoria."}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
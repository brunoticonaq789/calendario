"use client";

import type { CalendarGoalInput } from "@/core/calendar-engine";
import { COSMIC_AREA_VISUALS } from "@/core/palettes";
import { LIFE_AREAS, type LifeArea } from "@/models/schemas/common.schema";

export interface AreaHexagonsProps {
    goals: CalendarGoalInput[];
    selectedArea: LifeArea;
    areaLabels: Record<LifeArea, string>;
    onSelectArea: (area: LifeArea) => void;
    isPt: boolean;
}

const CX = 50;
const CY = 50;
const OUTER_R = 40;
const INNER_R = 12;

function polarPoint(radius: number, angleDeg: number): [number, number] {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

function makeSlicePath(startAngle: number, endAngle: number): string {
    const [x1, y1] = polarPoint(INNER_R, startAngle);
    const [x2, y2] = polarPoint(OUTER_R, startAngle);
    const [x3, y3] = polarPoint(OUTER_R, endAngle);
    const [x4, y4] = polarPoint(INNER_R, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return [
        `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        `L ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        `A ${OUTER_R} ${OUTER_R} 0 ${largeArc} 1 ${x3.toFixed(2)} ${y3.toFixed(2)}`,
        `L ${x4.toFixed(2)} ${y4.toFixed(2)}`,
        `A ${INNER_R} ${INNER_R} 0 ${largeArc} 0 ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        "Z",
    ].join(" ");
}

function isGoalPendingAi(goal: CalendarGoalInput): boolean {
    return (
        goal.rule_config?.source === "ai" &&
        goal.rule_config?.ai_approved !== true
    );
}

export function AreaHexagons({
    goals,
    selectedArea,
    areaLabels,
    onSelectArea,
    isPt,
}: AreaHexagonsProps) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {LIFE_AREAS.map((area) => {
                const areaGoals = goals.filter((g) => g.area === area);
                const count = areaGoals.length;
                const pendingCount = areaGoals.filter(isGoalPendingAi).length;
                const visual = COSMIC_AREA_VISUALS[area];
                const isSelected = selectedArea === area;

                // 6 sectores por defecto; si hay metas, se reparte proporcionalmente (ej. 2 metas => 3 partes c/u)
                const totalSegments = Math.max(6, count);
                const stepDeg = 360 / totalSegments;

                return (
                    <button
                        key={area}
                        type="button"
                        onClick={() => onSelectArea(area)}
                        className={`group flex flex-col items-center rounded-2xl border p-3 transition ${isSelected
                                ? "border-cyan-300/70 bg-[#102047]/95 shadow-[0_0_24px_rgba(34,211,238,0.22)]"
                                : "border-white/12 bg-[#0a1533]/80 hover:border-white/30"
                            }`}
                    >
                        <svg viewBox="0 0 100 100" className="h-20 w-20">
                            {/* Anillo hexagonal exterior */}
                            <polygon
                                points={Array.from({ length: 6 }, (_, i) => {
                                    const [x, y] = polarPoint(46, i * 60);
                                    return `${x.toFixed(1)},${y.toFixed(1)}`;
                                }).join(" ")}
                                fill="rgba(5, 9, 25, 0.75)"
                                stroke={
                                    pendingCount > 0
                                        ? visual.pendingStroke
                                        : count >= 2
                                            ? visual.glow
                                            : "rgba(255,255,255,0.2)"
                                }
                                strokeWidth={isSelected ? 2.4 : 1.5}
                            />

                            {/* Segmentos dinámicos */}
                            {Array.from({ length: totalSegments }, (_, idx) => {
                                const start = idx * stepDeg + 3;
                                const end = (idx + 1) * stepDeg - 3;

                                let fill = "rgba(255,255,255,0.06)";
                                let stroke = "rgba(255,255,255,0.12)";

                                if (count > 0) {
                                    // Cada meta ocupa `floor(6 / count)` segmentos si count <= 6, o 1 segmento si count > 6
                                    const mappedGoalIdx =
                                        count <= 6
                                            ? Math.min(count - 1, Math.floor((idx * count) / totalSegments))
                                            : idx;
                                    const goal = areaGoals[mappedGoalIdx];
                                    if (goal) {
                                        const pending = isGoalPendingAi(goal);
                                        fill = pending ? visual.fillPending : visual.fillApproved;
                                        stroke = pending ? visual.pendingStroke : visual.stroke;
                                    }
                                }

                                return (
                                    <path
                                        key={idx}
                                        d={makeSlicePath(start, end)}
                                        fill={fill}
                                        stroke={stroke}
                                        strokeWidth={1.2}
                                    />
                                );
                            })}

                            {/* Centro */}
                            <circle
                                cx={CX}
                                cy={CY}
                                r={INNER_R - 1}
                                fill="#071028"
                                stroke={count > 0 ? visual.glow : "rgba(255,255,255,0.2)"}
                                strokeWidth={1.2}
                            />
                            <text
                                x={CX}
                                y={CY + 4}
                                textAnchor="middle"
                                className="fill-white font-mono text-[12px] font-bold"
                            >
                                {count}
                            </text>
                        </svg>

                        <span className="mt-1.5 text-center text-xs font-bold text-white">
                            {areaLabels[area]}
                        </span>

                        <span
                            className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${pendingCount > 0
                                    ? "bg-amber-400/20 text-amber-200"
                                    : count >= 2
                                        ? "bg-emerald-400/20 text-emerald-200"
                                        : "bg-white/10 text-slate-300"
                                }`}
                        >
                            {pendingCount > 0
                                ? isPt
                                    ? `${pendingCount} pendente`
                                    : `${pendingCount} pend.`
                                : count >= 2
                                    ? isPt
                                        ? "Completa"
                                        : "Lista"
                                    : isPt
                                        ? `${count}/2 rec.`
                                        : `${count}/2 rec.`}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
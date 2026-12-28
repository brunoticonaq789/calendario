"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/models/schemas/common.schema";
import type { RawLocaleMessages } from "@/views/pdf/pdf-copy";
import { StepGoalsStudio } from "./wizard/StepGoalsStudio";
import { StepIdentity } from "./wizard/StepIdentity";
import { StepPreviewGate } from "./wizard/StepPreviewGate";
import { useWizardController } from "./wizard/useWizardController";

export interface WizardViewProps {
  messages: RawLocaleMessages;
  locale: Locale;
  appOrigin: string;
}

export function WizardView(props: WizardViewProps) {
  const t = useTranslations("wizard");
  const tCommon = useTranslations("common");
  const c = useWizardController(props);
  const isPt = props.locale === "pt-BR";

  if (!c.hydrated) {
    return (
      <main className="min-h-screen bg-[#050919] px-4 py-16 text-center text-sm text-slate-300">
        {t("previewLoading")}
      </main>
    );
  }

  const progressPercent = c.step === 1 ? 33 : c.step === 2 ? 66 : 100;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#050919] pb-20 text-slate-100">
      {/* Fondo cósmico multicapa */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 12%, rgba(56, 189, 248, 0.2), transparent 38%), radial-gradient(circle at 82% 24%, rgba(139, 92, 246, 0.2), transparent 42%), linear-gradient(180deg, #050919 0%, #091330 55%, #050919 100%)",
        }}
      />

      <div className="relative z-10">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060d24]/85 text-white backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold ring-1 ring-cyan-300/35"
                style={{
                  backgroundColor: c.theme.headerBg,
                  color: c.theme.headerInk,
                }}
              >
                27
              </span>
              <span className="text-sm font-bold tracking-tight sm:text-base">
                {tCommon("brand")}
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => c.handleLocaleSwitch("es")}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${props.locale === "es"
                    ? "border-cyan-300 bg-cyan-400 text-[#041024]"
                    : "border-white/20 bg-white/5 text-white"
                  }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => c.handleLocaleSwitch("pt-BR")}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${props.locale === "pt-BR"
                    ? "border-cyan-300 bg-cyan-400 text-[#041024]"
                    : "border-white/20 bg-white/5 text-white"
                  }`}
              >
                PT-BR
              </button>
            </div>
          </div>
          <div className="h-1 w-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-cyan-300 via-emerald-300 to-violet-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t("title")}
              </h1>
              <p className="mt-1 text-sm text-slate-300">{t("subtitle")}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-white">
                {c.store.goals.length} {isPt ? "metas" : "metas"}
              </span>
              <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-cyan-200">
                {c.coveredAreasCount}/6 {isPt ? "áreas" : "áreas"}
              </span>
            </div>
          </div>

          <nav className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
            {([1, 2, 3] as const).map((s) => {
              const label =
                s === 1 ? t("step1") : s === 2 ? t("step2") : t("step3");
              const active = c.step === s;
              const completed = c.step > s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => c.setStep(s)}
                  className={`rounded-xl border px-3 py-3 text-center text-xs font-semibold transition sm:text-sm ${active
                      ? "border-cyan-300 bg-cyan-400/20 text-white shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                      : completed
                        ? "border-emerald-300/35 bg-emerald-400/10 text-emerald-200"
                        : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {c.store.isPremium && (
            <div className="mb-6 rounded-xl border border-emerald-300/40 bg-emerald-400/15 px-4 py-3 text-sm font-semibold text-emerald-100">
              {t("unlockedBanner")}
            </div>
          )}

          {c.formError && (
            <div className="mb-5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 text-sm font-medium text-rose-100">
              {c.formError}
            </div>
          )}

          {c.step === 1 && (
            <StepIdentity
              locale={props.locale}
              clampedPrimary={c.clampedPrimary}
              clampedAccent={c.clampedAccent}
              primaryContrast={c.primaryContrast}
              accentContrast={c.accentContrast}
              onRotateYearMotto={c.handleRotateYearMotto}
              onNext={c.handleNextStep}
            />
          )}

          {c.step === 2 && (
            <StepGoalsStudio
              locale={props.locale}
              theme={c.theme}
              goalForm={c.goalForm}
              setGoalForm={c.setGoalForm}
              goalsByArea={c.goalsByArea}
              pendingAiGoals={c.pendingAiGoals}
              aiInput={c.aiInput}
              setAiInput={c.setAiInput}
              aiParseLoading={c.aiParseLoading}
              aiParseNotice={c.aiParseNotice}
              onSubmitGoal={c.handleSubmitGoal}
              onEditGoal={c.handleEditGoal}
              onAddTemplate={c.handleAddTemplate}
              onAiParseGoals={() => void c.handleAiParseGoals()}
              onPrev={() => c.setStep(1)}
              onNext={c.handleNextStep}
            />
          )}

          {c.step === 3 && (
            <StepPreviewGate
              locale={props.locale}
              copy={c.copy}
              qrUrl={c.qrUrl}
              clampedPrimary={c.clampedPrimary}
              clampedAccent={c.clampedAccent}
              goalsWithAiPlan={c.goalsWithAiPlan}
              saveState={c.saveState}
              saveMessage={c.saveMessage}
              checkoutMessage={c.checkoutMessage}
              openingCheckout={c.openingCheckout}
              aiPlanLoading={c.aiPlanLoading}
              aiPlanNotice={c.aiPlanNotice}
              onRotateMonthQuote={c.handleRotateMonthQuote}
              onAiActionPlan={() => void c.handleAiActionPlan()}
              onPersist={() => void c.persistToServer()}
              onUnlockCheckout={() => void c.handleUnlockCheckout()}
              onVerifyPayment={() => void c.handleVerifyPayment()}
              onPrev={() => c.setStep(2)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
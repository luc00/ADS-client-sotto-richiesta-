import { Check, ArrowRight } from 'lucide-react';
import { SERVICE_PLANS, type PlanId } from '../data/plans';
import { formatEur } from '../utils/checkout';

interface PricingSectionProps {
  onSelectPlan: (planId: PlanId) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  return (
    <section
      id="pacchetti"
      className="border-b border-[var(--color-border)] bg-[var(--color-muted)]/55"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-balance font-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">
            Pacchetti e prezzi
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-muted-foreground)]">
            Prezzi mensili trasparenti, nessun vincolo annuale. Seleziona il piano per accedere al checkout.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
          {SERVICE_PLANS.map((plan) => {
            const isRecommended = Boolean(plan.recommended);
            return (
              <article
                key={plan.id}
                className={`flex flex-col rounded-md p-6 sm:p-7 ${
                  isRecommended
                    ? 'border border-[var(--color-foreground)] bg-[var(--color-mint)]/55'
                    : 'border border-[var(--color-border)] bg-[var(--color-card)]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold tracking-tight text-[var(--color-foreground)]">
                    {plan.name}
                  </h3>
                  {isRecommended && (
                    <span className="text-xs font-semibold tracking-[0.04em] text-[var(--color-secondary-foreground)] whitespace-nowrap shrink-0">
                      Più scelto
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                  {plan.platformsLabel}
                </p>

                <div className="mt-5 flex items-baseline gap-1.5 border-b border-[var(--color-border)] pb-5">
                  <span className="font-display text-4xl font-semibold tracking-[-0.02em] tabular-nums text-[var(--color-foreground)]">
                    {formatEur(plan.monthlyPriceEur).replace(/\s/g, '')}
                  </span>
                  <span className="text-sm text-[var(--color-muted-foreground)]">
                    /mese + IVA
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  {plan.tagline}
                </p>

                <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[var(--color-foreground)]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-secondary-foreground)]"
                        aria-hidden="true"
                      />
                      <span className="leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded px-5 text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2 ${
                      isRecommended
                        ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]'
                        : 'border border-[var(--color-foreground)] bg-transparent text-[var(--color-foreground)] hover:bg-[var(--color-primary)] hover:text-[var(--color-primary-foreground)]'
                    }`}
                  >
                    <span>{plan.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                  <p className="mt-2.5 text-center text-xs text-[var(--color-muted-foreground)]">
                    Attivazione {plan.activationTime.replace('24 ore prioritarie', '24h prioritarie')} · {plan.minAdBudgetHint.replace('Consigliato da', 'Budget da')}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clear disclosure about ad spend excluded */}
        <p className="mx-auto mt-7 max-w-2xl border-t border-[var(--color-border)] pt-5 text-center text-sm leading-relaxed text-[var(--color-muted-foreground)]">
          <strong className="font-semibold text-[var(--color-foreground)]">
            Budget pubblicitario escluso:
          </strong>{' '}
          il canone copre la nostra gestione completa (strategia, creatività, testi, ottimizzazione e report). Il budget da spendere negli annunci viene versato direttamente da te a Meta e TikTok dal tuo account pubblicitario.
        </p>
      </div>
    </section>
  );
}

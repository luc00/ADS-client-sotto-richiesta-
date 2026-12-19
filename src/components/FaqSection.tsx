import { useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import { FAQ_ITEMS } from '../data/plans';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  function toggleItem(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <section
      id="faq"
      className="border-b border-[var(--color-border)] bg-[var(--color-background)]"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        {/* Minimal text-only trust & payment methods line (no logos) */}
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-foreground)]">
            <Lock
              className="h-4 w-4 shrink-0 text-[var(--color-secondary-foreground)]"
              aria-hidden="true"
            />
            <span>Pagamento sicuro SSL 256-bit</span>
          </div>
          <p className="text-xs tracking-[0.03em] text-[var(--color-muted-foreground)]">
            Visa · Mastercard · American Express · Apple Pay · Google Pay · Stripe
          </p>
        </div>

        {/* FAQ */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-balance font-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">
              Domande frequenti
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
              Chiarimenti essenziali su fatturazione, durata, budget pubblicitario e attivazione.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors duration-150 hover:text-[var(--color-secondary-foreground)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
                    >
                      <span className="font-display text-base font-medium text-[var(--color-foreground)]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--color-muted-foreground)] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[var(--color-foreground)]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={panelId}
                        className="pb-5 pr-8 text-sm leading-[1.7] text-[var(--color-muted-foreground)]"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

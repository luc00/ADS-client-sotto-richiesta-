import { ArrowRight, Check } from 'lucide-react';
import { formatEur, type OrderReceipt } from '../utils/checkout';

interface HeroProps {
  latestReceipt: OrderReceipt | null;
  onOpenReceipt: () => void;
}

export function Hero({ latestReceipt, onOpenReceipt }: HeroProps) {
  return (
    <section
      id="top"
      className="border-b border-[var(--color-border)] bg-[var(--color-mint-soft)]"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        {latestReceipt && (
          <div className="mx-auto mb-10 flex max-w-2xl flex-col gap-3 rounded border border-[var(--color-mint-deep)] bg-[var(--color-card)] px-4 py-3.5 text-sm text-[var(--color-foreground)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-secondary-foreground)]"
                aria-hidden="true"
              />
              <p>
                <span className="font-semibold">
                  Ordine confermato ({latestReceipt.orderId}).
                </span>{' '}
                Pacchetto <span className="font-semibold">{latestReceipt.planName}</span> —{' '}
                <span className="font-mono tabular-nums">
                  {formatEur(latestReceipt.totals.grossEur, true)}
                </span>
                . Attivazione in {latestReceipt.activationTime}.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenReceipt}
              className="self-start sm:self-auto whitespace-nowrap shrink-0 text-sm font-semibold text-[var(--color-foreground)] underline underline-offset-4 hover:text-[var(--color-secondary-foreground)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
            >
              Vedi ricevuta
            </button>
          </div>
        )}

        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-[0.08em] text-[var(--color-secondary-foreground)]">
            Meta Ads · TikTok Ads · Instagram
          </p>

          <h1 className="mt-5 text-balance font-display text-[clamp(2.25rem,4.8vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--color-foreground)]">
            Porta più clienti al tuo business con la pubblicità sui social
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-[1.7] text-[var(--color-muted-foreground)] sm:text-lg">
            Scegli il pacchetto e paga online in pochi minuti: noi gestiamo creatività, testi, configurazione e attivazione delle tue campagne.
          </p>

          <div className="mt-9 flex justify-center">
            <a
              href="#pacchetti"
              className="inline-flex h-12 items-center justify-center gap-2 rounded bg-[var(--color-primary)] px-7 text-sm font-medium tracking-[0.02em] text-[var(--color-primary-foreground)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2"
            >
              <span>Scegli il pacchetto e inizia</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-7 text-xs tracking-[0.02em] text-[var(--color-muted-foreground)]">
            Pagamento sicuro SSL · Nessun vincolo annuale · Attivazione in 24/48 ore
          </p>
        </div>
      </div>
    </section>
  );
}

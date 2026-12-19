import { useEffect, useState, type FormEvent } from 'react';
import { Check, Loader2, Lock, X } from 'lucide-react';
import {
  SERVICE_PLANS,
  STUDIO_CONTACT,
  type LegalDocument,
  type PlanId,
} from '../data/plans';
import {
  computeOrderTotals,
  createOrderReceipt,
  detectCardBrand,
  formatCardNumber,
  formatEur,
  formatExpiry,
  getPlanById,
  validateCheckoutForm,
  type CheckoutFieldErrors,
  type CheckoutFormInput,
  type OrderReceipt,
  type PaymentMethod,
} from '../utils/checkout';

interface CheckoutModalProps {
  isOpen: boolean;
  selectedPlanId: PlanId;
  initialReceipt: OrderReceipt | null;
  onChangePlan: (planId: PlanId) => void;
  onOrderConfirmed: (receipt: OrderReceipt) => void;
  onStartNewOrder: () => void;
  onOpenLegal: (docId: LegalDocument['id']) => void;
  onClose: () => void;
}

const EMPTY_FORM: CheckoutFormInput = {
  businessName: '',
  email: '',
  phone: '',
  socialOrWebsite: '',
  businessDescription: '',
  paymentMethod: 'card',
  cardHolder: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvc: '',
  acceptTerms: false,
};

export function CheckoutModal({
  isOpen,
  selectedPlanId,
  initialReceipt,
  onChangePlan,
  onOrderConfirmed,
  onStartNewOrder,
  onOpenLegal,
  onClose,
}: CheckoutModalProps) {
  const [form, setForm] = useState<CheckoutFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<CheckoutFieldErrors>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedReceipt, setConfirmedReceipt] = useState<OrderReceipt | null>(
    initialReceipt,
  );

  useEffect(() => {
    setConfirmedReceipt(initialReceipt);
    if (isOpen && !initialReceipt) {
      setErrors({});
    }
  }, [initialReceipt, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isProcessing) {
        onClose();
      }
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const activePlan = getPlanById(selectedPlanId);
  const totals = computeOrderTotals(activePlan.monthlyPriceEur);
  const cardBrand = detectCardBrand(form.cardNumber);

  function updateField<K extends keyof CheckoutFormInput>(
    key: K,
    value: CheckoutFormInput[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function handlePaymentMethodChange(method: PaymentMethod) {
    setForm((prev) => ({ ...prev, paymentMethod: method }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.cardHolder;
      delete next.cardNumber;
      delete next.cardExpiry;
      delete next.cardCvc;
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isProcessing) return;

    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsProcessing(true);

    // Simulated Stripe payment confirmation flow
    window.setTimeout(() => {
      const receipt = createOrderReceipt(selectedPlanId, form);
      setIsProcessing(false);
      setConfirmedReceipt(receipt);
      setForm(EMPTY_FORM);
      onOrderConfirmed(receipt);
    }, 850);
  }

  function handleResetForNewOrder() {
    setConfirmedReceipt(null);
    setForm(EMPTY_FORM);
    setErrors({});
    onStartNewOrder();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[oklch(17%_0.01_150/0.55)] p-3 sm:p-5 animate-modal-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isProcessing) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[calc(100vh-1.5rem)] w-full max-w-4xl flex-col overflow-hidden rounded-md border border-[var(--color-border)] bg-[var(--color-card)] shadow-xl sm:max-h-[calc(100vh-2.5rem)] animate-modal-panel">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--color-card)] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2
              id="checkout-modal-title"
              className="font-display text-lg font-semibold tracking-tight text-[var(--color-foreground)]"
            >
              {confirmedReceipt
                ? 'Ordine confermato'
                : 'Completa ordine e pagamento'}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">
              {confirmedReceipt
                ? `Riferimento pratica ${confirmedReceipt.orderId}`
                : 'Pagamento sicuro SSL · Nessun vincolo annuale'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            aria-label="Chiudi finestra di checkout"
            className="inline-flex h-9 w-9 items-center justify-center rounded text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)] disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {confirmedReceipt ? (
            <div className="p-6 sm:p-10">
              <div className="mx-auto max-w-xl text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-mint-deep)] bg-[var(--color-mint)] text-[var(--color-foreground)]">
                  <Check className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-[var(--color-foreground)]">
                  Grazie, {confirmedReceipt.businessName}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted-foreground)] sm:text-base">
                  Abbiamo ricevuto la tua richiesta per il pacchetto{' '}
                  <strong className="text-[var(--color-foreground)]">
                    {confirmedReceipt.planName}
                  </strong>
                  . Riceverai conferma e istruzioni su{' '}
                  <strong className="text-[var(--color-foreground)]">
                    {confirmedReceipt.email}
                  </strong>
                  .
                </p>
              </div>

              <dl className="mx-auto mt-7 max-w-xl divide-y divide-[var(--color-border)] rounded-md border border-[var(--color-border)] bg-[var(--color-muted)]/55 text-sm">
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[var(--color-muted-foreground)]">Numero ordine</dt>
                  <dd className="font-mono font-medium tabular-nums text-[var(--color-foreground)]">
                    {confirmedReceipt.orderId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[var(--color-muted-foreground)]">Pacchetto</dt>
                  <dd className="font-semibold text-[var(--color-foreground)] text-right">
                    {confirmedReceipt.planName} · {confirmedReceipt.platformsLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[var(--color-muted-foreground)]">Pagamento</dt>
                  <dd className="font-medium text-[var(--color-foreground)]">
                    {confirmedReceipt.paymentSummary}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[var(--color-muted-foreground)]">
                    Imponibile + IVA (22%)
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums text-[var(--color-foreground)]">
                    {formatEur(confirmedReceipt.totals.grossEur, true)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[var(--color-muted-foreground)]">
                    Attivazione stimata
                  </dt>
                  <dd className="font-medium text-[var(--color-secondary-foreground)]">
                    {confirmedReceipt.activationTime}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-[var(--color-muted-foreground)]">
                    Profilo / sito
                  </dt>
                  <dd className="max-w-[260px] truncate font-medium text-[var(--color-foreground)]">
                    {confirmedReceipt.socialOrWebsite}
                  </dd>
                </div>
              </dl>

              <p className="mx-auto mt-4 max-w-xl text-center text-xs text-[var(--color-muted-foreground)]">
                Ambiente dimostrativo predisposto per Stripe: nessun addebito reale eseguito.
                Per assistenza scrivi a {STUDIO_CONTACT.email}.
              </p>

              <div className="mx-auto mt-7 flex max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center rounded bg-[var(--color-primary)] px-6 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2"
                >
                  Torna alla pagina
                </button>
                <button
                  type="button"
                  onClick={handleResetForNewOrder}
                  className="inline-flex h-11 items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-card)] px-6 text-sm font-medium text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-muted)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2"
                >
                  Ordina un altro pacchetto
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Summary Column */}
              <aside className="border-b border-[var(--color-border)] bg-[var(--color-mint-soft)] p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
                <p className="text-xs font-semibold tracking-[0.04em] text-[var(--color-muted-foreground)]">
                  Riepilogo piano
                </p>

                <div
                  className="mt-2.5 grid grid-cols-3 gap-1 rounded border border-[var(--color-border)] bg-[var(--color-card)] p-1"
                  role="group"
                  aria-label="Cambia pacchetto"
                >
                  {SERVICE_PLANS.map((plan) => {
                    const isActive = plan.id === selectedPlanId;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => onChangePlan(plan.id)}
                        className={`h-8 rounded-sm text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                            : 'text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'
                        }`}
                      >
                        {plan.name}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[var(--color-foreground)]">
                      {activePlan.name}
                    </h3>
                    <span className="font-display text-base font-semibold tabular-nums text-[var(--color-foreground)]">
                      {formatEur(activePlan.monthlyPriceEur).replace(/\s/g, '')}/mese
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--color-muted-foreground)]">
                    {activePlan.platformsLabel}
                  </p>

                  <ul className="mt-4 space-y-2 text-[13px] text-[var(--color-foreground)]">
                    {activePlan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-secondary-foreground)]"
                          aria-hidden="true"
                        />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="mt-6 space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
                  <div className="flex items-center justify-between text-[var(--color-muted-foreground)]">
                    <dt>Canone mensile</dt>
                    <dd className="font-mono tabular-nums">
                      {formatEur(totals.netEur, true)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-[var(--color-muted-foreground)]">
                    <dt>IVA (22%)</dt>
                    <dd className="font-mono tabular-nums">
                      {formatEur(totals.vatEur, true)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[var(--color-border)] pt-3 text-[var(--color-foreground)]">
                    <dt className="font-semibold">Totale oggi</dt>
                    <dd className="font-mono text-lg font-semibold tabular-nums">
                      {formatEur(totals.grossEur, true)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-xs leading-relaxed text-[var(--color-muted-foreground)]">
                  Budget pubblicitario escluso dal canone. Disdetta libera in qualsiasi momento.
                </p>

                <p className="mt-5 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-muted-foreground)]">
                  Visa · Mastercard · Amex · Apple Pay · Google Pay · Stripe
                </p>
              </aside>

              {/* Form Column */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4 bg-[var(--color-card)] p-5 sm:p-6 lg:col-span-7"
              >
                <div>
                  <h3 className="font-display text-sm font-semibold text-[var(--color-foreground)]">
                    1. Dati del tuo business
                  </h3>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-business-name"
                        className="block text-xs font-medium text-[var(--color-foreground)]"
                      >
                        Nome / Azienda *
                      </label>
                      <input
                        id="checkout-business-name"
                        type="text"
                        value={form.businessName}
                        onChange={(e) => updateField('businessName', e.target.value)}
                        placeholder="Es. Studio Dentistico Bianchi S.r.l."
                        autoComplete="organization"
                        aria-invalid={Boolean(errors.businessName)}
                        className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                          errors.businessName
                            ? 'border-red-600'
                            : 'border-[var(--color-border)]'
                        }`}
                      />
                      {errors.businessName && (
                        <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                          {errors.businessName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-medium text-[var(--color-foreground)]"
                      >
                        Email *
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="nome@azienda.it"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                          errors.email ? 'border-red-600' : 'border-[var(--color-border)]'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-medium text-[var(--color-foreground)]"
                      >
                        Telefono / WhatsApp *
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="+39 340 000 0000"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                          errors.phone ? 'border-red-600' : 'border-[var(--color-border)]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-social"
                        className="block text-xs font-medium text-[var(--color-foreground)]"
                      >
                        Link ai profili social o sito web *
                      </label>
                      <input
                        id="checkout-social"
                        type="text"
                        value={form.socialOrWebsite}
                        onChange={(e) => updateField('socialOrWebsite', e.target.value)}
                        placeholder="https://instagram.com/tuobrand o www.tuosito.it"
                        aria-invalid={Boolean(errors.socialOrWebsite)}
                        className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                          errors.socialOrWebsite
                            ? 'border-red-600'
                            : 'border-[var(--color-border)]'
                        }`}
                      />
                      {errors.socialOrWebsite && (
                        <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                          {errors.socialOrWebsite}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="checkout-description"
                        className="block text-xs font-medium text-[var(--color-foreground)]"
                      >
                        Breve descrizione dell’attività *
                      </label>
                      <textarea
                        id="checkout-description"
                        rows={2}
                        value={form.businessDescription}
                        onChange={(e) =>
                          updateField('businessDescription', e.target.value)
                        }
                        placeholder="Cosa vendi, dove operi e quali clienti vorresti raggiungere."
                        aria-invalid={Boolean(errors.businessDescription)}
                        className={`mt-1 w-full rounded border bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                          errors.businessDescription
                            ? 'border-red-600'
                            : 'border-[var(--color-border)]'
                        }`}
                      />
                      {errors.businessDescription && (
                        <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                          {errors.businessDescription}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Payment Section */}
                <div className="border-t border-[var(--color-border)] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-sm font-semibold text-[var(--color-foreground)]">
                      2. Metodo di pagamento
                    </h3>
                    <span className="text-xs text-[var(--color-muted-foreground)]">
                      Stripe (simulato)
                    </span>
                  </div>

                  <div
                    className="mt-2.5 grid grid-cols-3 gap-2"
                    role="radiogroup"
                    aria-label="Seleziona metodo di pagamento"
                  >
                    {(
                      [
                        { id: 'card', label: 'Carta' },
                        { id: 'apple_pay', label: 'Apple Pay' },
                        { id: 'google_pay', label: 'Google Pay' },
                      ] as const
                    ).map((option) => {
                      const isSelected = form.paymentMethod === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handlePaymentMethodChange(option.id)}
                          className={`flex h-10 items-center justify-center rounded border text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                            isSelected
                              ? 'border-[var(--color-foreground)] bg-[var(--color-mint)] text-[var(--color-foreground)]'
                              : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {form.paymentMethod === 'card' ? (
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label
                          htmlFor="checkout-card-holder"
                          className="block text-xs font-medium text-[var(--color-foreground)]"
                        >
                          Titolare carta *
                        </label>
                        <input
                          id="checkout-card-holder"
                          type="text"
                          value={form.cardHolder}
                          onChange={(e) => updateField('cardHolder', e.target.value)}
                          placeholder="Nome e cognome sulla carta"
                          autoComplete="cc-name"
                          aria-invalid={Boolean(errors.cardHolder)}
                          className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 text-sm text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                            errors.cardHolder
                              ? 'border-red-600'
                              : 'border-[var(--color-border)]'
                          }`}
                        />
                        {errors.cardHolder && (
                          <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                            {errors.cardHolder}
                          </p>
                        )}
                      </div>

                      <div className="col-span-2">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="checkout-card-number"
                            className="block text-xs font-medium text-[var(--color-foreground)]"
                          >
                            Numero carta *
                          </label>
                          {cardBrand !== 'unknown' && (
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-muted-foreground)]">
                              {cardBrand}
                            </span>
                          )}
                        </div>
                        <input
                          id="checkout-card-number"
                          type="text"
                          inputMode="numeric"
                          value={form.cardNumber}
                          onChange={(e) =>
                            updateField('cardNumber', formatCardNumber(e.target.value))
                          }
                          placeholder="4242 4242 4242 4242"
                          autoComplete="cc-number"
                          aria-invalid={Boolean(errors.cardNumber)}
                          className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 font-mono text-sm tabular-nums text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                            errors.cardNumber
                              ? 'border-red-600'
                              : 'border-[var(--color-border)]'
                          }`}
                        />
                        {errors.cardNumber && (
                          <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                            {errors.cardNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-card-expiry"
                          className="block text-xs font-medium text-[var(--color-foreground)]"
                        >
                          Scadenza (MM/AA) *
                        </label>
                        <input
                          id="checkout-card-expiry"
                          type="text"
                          inputMode="numeric"
                          value={form.cardExpiry}
                          onChange={(e) =>
                            updateField('cardExpiry', formatExpiry(e.target.value))
                          }
                          placeholder="12/28"
                          autoComplete="cc-exp"
                          aria-invalid={Boolean(errors.cardExpiry)}
                          className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 font-mono text-sm tabular-nums text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                            errors.cardExpiry
                              ? 'border-red-600'
                              : 'border-[var(--color-border)]'
                          }`}
                        />
                        {errors.cardExpiry && (
                          <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                            {errors.cardExpiry}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="checkout-card-cvc"
                          className="block text-xs font-medium text-[var(--color-foreground)]"
                        >
                          CVC *
                        </label>
                        <input
                          id="checkout-card-cvc"
                          type="text"
                          inputMode="numeric"
                          maxLength={cardBrand === 'amex' ? 4 : 3}
                          value={form.cardCvc}
                          onChange={(e) =>
                            updateField(
                              'cardCvc',
                              e.target.value.replace(/\D+/g, '').slice(0, 4),
                            )
                          }
                          placeholder={cardBrand === 'amex' ? '1234' : '424'}
                          autoComplete="cc-csc"
                          aria-invalid={Boolean(errors.cardCvc)}
                          className={`mt-1 h-10 w-full rounded border bg-[var(--color-background)] px-3 font-mono text-sm tabular-nums text-[var(--color-foreground)] placeholder:text-[oklch(62%_0.015_150)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                            errors.cardCvc
                              ? 'border-red-600'
                              : 'border-[var(--color-border)]'
                          }`}
                        />
                        {errors.cardCvc && (
                          <p className="mt-1 text-xs font-medium text-red-700" role="alert">
                            {errors.cardCvc}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 rounded border border-[var(--color-border)] bg-[var(--color-muted)]/60 p-4 text-xs leading-relaxed text-[var(--color-muted-foreground)]">
                      <strong className="font-semibold text-[var(--color-foreground)]">
                        {form.paymentMethod === 'apple_pay'
                          ? 'Apple Pay'
                          : 'Google Pay'}
                      </strong>{' '}
                      — premi conferma qui sotto per autorizzare la simulazione di pagamento tramite Stripe Express.
                    </div>
                  )}

                  <p className="mt-2 text-[11px] text-[var(--color-muted-foreground)]">
                    Modalità dimostrativa: carta di test 4242 4242 4242 4242 con scadenza futura.
                  </p>
                </div>

                {/* Terms & Privacy Checkbox */}
                <div className="pt-0.5">
                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--color-muted-foreground)] cursor-pointer">
                    <input
                      id="checkout-terms"
                      type="checkbox"
                      checked={form.acceptTerms}
                      onChange={(e) => updateField('acceptTerms', e.target.checked)}
                      aria-invalid={Boolean(errors.acceptTerms)}
                      className="mt-0.5 h-4 w-4 rounded-sm border-[var(--color-border)] accent-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)]"
                    />
                    <span>
                      Accetto i{' '}
                      <button
                        type="button"
                        onClick={() => onOpenLegal('termini')}
                        className="font-semibold text-[var(--color-foreground)] underline underline-offset-2 hover:text-[var(--color-secondary-foreground)] cursor-pointer"
                      >
                        Termini di servizio
                      </button>{' '}
                      e la{' '}
                      <button
                        type="button"
                        onClick={() => onOpenLegal('privacy')}
                        className="font-semibold text-[var(--color-foreground)] underline underline-offset-2 hover:text-[var(--color-secondary-foreground)] cursor-pointer"
                      >
                        Privacy Policy
                      </button>{' '}
                      (budget pubblicitario escluso dal canone).
                    </span>
                  </label>
                  {errors.acceptTerms && (
                    <p className="mt-1.5 text-xs font-medium text-red-700" role="alert">
                      {errors.acceptTerms}
                    </p>
                  )}
                </div>

                {/* Primary Pay Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded bg-[var(--color-primary)] px-6 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-wait disabled:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Elaborazione pagamento sicuro...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {form.paymentMethod === 'apple_pay'
                          ? `Paga ${formatEur(totals.grossEur, true)} con Apple Pay`
                          : form.paymentMethod === 'google_pay'
                            ? `Paga ${formatEur(totals.grossEur, true)} con Google Pay`
                            : `Paga ${formatEur(totals.grossEur, true)} in sicurezza`}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

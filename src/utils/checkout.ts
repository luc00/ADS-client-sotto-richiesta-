import { SERVICE_PLANS, type PlanId, type ServicePlan } from '../data/plans';

export type PaymentMethod = 'card' | 'apple_pay' | 'google_pay';
export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'unknown';

export const VAT_RATE = 0.22;
export const RECEIPT_STORAGE_KEY = 'quotaads_latest_receipt_v1';

export interface OrderTotals {
  netEur: number;
  vatEur: number;
  grossEur: number;
}

export interface CheckoutFormInput {
  businessName: string;
  email: string;
  phone: string;
  socialOrWebsite: string;
  businessDescription: string;
  paymentMethod: PaymentMethod;
  cardHolder: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  acceptTerms: boolean;
}

export type CheckoutFieldErrors = Partial<Record<keyof CheckoutFormInput, string>>;

export interface OrderReceipt {
  orderId: string;
  createdAtIso: string;
  planId: PlanId;
  planName: string;
  platformsLabel: string;
  totals: OrderTotals;
  businessName: string;
  email: string;
  phone: string;
  socialOrWebsite: string;
  businessDescription: string;
  paymentMethod: PaymentMethod;
  paymentSummary: string;
  activationTime: string;
}

export function getPlanById(planId: PlanId): ServicePlan {
  return SERVICE_PLANS.find((p) => p.id === planId) ?? SERVICE_PLANS[1];
}

export function computeOrderTotals(monthlyNetEur: number): OrderTotals {
  const netEur = roundCurrency(monthlyNetEur);
  const vatEur = roundCurrency(netEur * VAT_RATE);
  const grossEur = roundCurrency(netEur + vatEur);
  return { netEur, vatEur, grossEur };
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatEur(amount: number, showDecimals = false): string {
  const rounded = showDecimals ? amount : Math.round(amount);
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rounded);
}

export function digitsOnly(value: string): string {
  return value.replace(/\D+/g, '');
}

export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = digitsOnly(cardNumber);
  if (digits.startsWith('4')) return 'visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'mastercard';
  }
  if (/^3[47]/.test(digits)) return 'amex';
  return 'unknown';
}

export function formatCardNumber(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 16);
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

export function formatExpiry(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidLuhn(cardNumber: string): boolean {
  const digits = digitsOnly(cardNumber);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isValidExpiry(expiry: string, referenceDate: Date = new Date()): boolean {
  const match = expiry.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  if (year < refYear) return false;
  if (year === refYear && month < refMonth) return false;
  return true;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = digitsOnly(phone);
  return digits.length >= 8 && digits.length <= 15;
}

export function isValidLinkOrHandle(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 3) return false;
  if (trimmed.startsWith('@')) return trimmed.length >= 3 && !trimmed.includes(' ');
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.hostname.includes('.') && !parsed.hostname.startsWith('.');
  } catch {
    return false;
  }
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
  referenceDate: Date = new Date(),
): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};

  if (input.businessName.trim().length < 2) {
    errors.businessName = 'Inserisci il tuo nome o quello della tua azienda.';
  }

  if (!isValidEmail(input.email)) {
    errors.email = 'Inserisci un indirizzo email valido.';
  }

  if (!isValidPhone(input.phone)) {
    errors.phone = 'Inserisci un numero di telefono o WhatsApp valido.';
  }

  if (!isValidLinkOrHandle(input.socialOrWebsite)) {
    errors.socialOrWebsite = 'Inserisci un URL valido o un handle social (es. @tuobrand).';
  }

  if (input.businessDescription.trim().length < 12) {
    errors.businessDescription = 'Descrivi brevemente cosa vendi o il tuo obiettivo (min. 12 caratteri).';
  }

  if (input.paymentMethod === 'card') {
    if (input.cardHolder.trim().length < 3) {
      errors.cardHolder = 'Inserisci il nome del titolare della carta.';
    }

    const digits = digitsOnly(input.cardNumber);
    if (digits.length < 13 || !isValidLuhn(digits)) {
      errors.cardNumber = 'Numero di carta non valido.';
    }

    if (!isValidExpiry(input.cardExpiry, referenceDate)) {
      errors.cardExpiry = 'Data di scadenza non valida (MM/AA).';
    }

    const cvcDigits = digitsOnly(input.cardCvc);
    const brand = detectCardBrand(digits);
    const expectedLen = brand === 'amex' ? 4 : 3;
    if (cvcDigits.length !== expectedLen) {
      errors.cardCvc = expectedLen === 4 ? 'Inserisci 4 cifre.' : 'Inserisci 3 cifre.';
    }
  }

  if (!input.acceptTerms) {
    errors.acceptTerms = 'Accetta i Termini di servizio e la Privacy Policy per procedere.';
  }

  return errors;
}

export function buildPaymentSummary(input: CheckoutFormInput): string {
  if (input.paymentMethod === 'apple_pay') {
    return 'Apple Pay (Stripe Express)';
  }
  if (input.paymentMethod === 'google_pay') {
    return 'Google Pay (Stripe Express)';
  }
  const digits = digitsOnly(input.cardNumber);
  const last4 = digits.slice(-4).padStart(4, '•');
  const brand = detectCardBrand(digits);
  const brandLabel =
    brand === 'visa'
      ? 'Visa'
      : brand === 'mastercard'
        ? 'Mastercard'
        : brand === 'amex'
          ? 'American Express'
          : 'Carta';
  return `${brandLabel} •••• ${last4}`;
}

export function createOrderReceipt(
  planId: PlanId,
  input: CheckoutFormInput,
  now: Date = new Date(),
): OrderReceipt {
  const plan = getPlanById(planId);
  const randomSuffix = String(now.getTime()).slice(-5);
  return {
    orderId: `QA-${now.getFullYear()}-${randomSuffix}`,
    createdAtIso: now.toISOString(),
    planId: plan.id,
    planName: plan.name,
    platformsLabel: plan.platformsLabel,
    totals: computeOrderTotals(plan.monthlyPriceEur),
    businessName: input.businessName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    socialOrWebsite: input.socialOrWebsite.trim(),
    businessDescription: input.businessDescription.trim(),
    paymentMethod: input.paymentMethod,
    paymentSummary: buildPaymentSummary(input),
    activationTime: plan.activationTime,
  };
}

export function saveReceiptToStorage(receipt: OrderReceipt): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function loadReceiptFromStorage(): OrderReceipt | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(RECEIPT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OrderReceipt>;
    if (!parsed || typeof parsed.orderId !== 'string' || typeof parsed.planName !== 'string') {
      return null;
    }
    return parsed as OrderReceipt;
  } catch {
    return null;
  }
}

export function clearReceiptFromStorage(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(RECEIPT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage failures
  }
}

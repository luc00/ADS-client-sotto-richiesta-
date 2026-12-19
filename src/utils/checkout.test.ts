import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOrderTotals,
  createOrderReceipt,
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  isValidExpiry,
  isValidLinkOrHandle,
  isValidLuhn,
  validateCheckoutForm,
  type CheckoutFormInput,
} from './checkout';

const BASE_VALID_CARD_INPUT: CheckoutFormInput = {
  businessName: 'Pizzeria Da Marco S.r.l.',
  email: 'marco@pizzeriamarco.it',
  phone: '+39 340 123 4567',
  socialOrWebsite: 'https://instagram.com/pizzeriadamarco',
  businessDescription: 'Pizzeria napoletana a Milano, vogliamo più prenotazioni infrasettimanali.',
  paymentMethod: 'card',
  cardHolder: 'Marco Rossi',
  cardNumber: '4242 4242 4242 4242',
  cardExpiry: '12/28',
  cardCvc: '424',
  acceptTerms: true,
};

test('computeOrderTotals calculates Italian 22% VAT accurately', () => {
  const starter = computeOrderTotals(299);
  assert.equal(starter.netEur, 299);
  assert.equal(starter.vatEur, 65.78);
  assert.equal(starter.grossEur, 364.78);

  const growth = computeOrderTotals(599);
  assert.equal(growth.netEur, 599);
  assert.equal(growth.vatEur, 131.78);
  assert.equal(growth.grossEur, 730.78);
});

test('card formatting and brand detection work as expected', () => {
  assert.equal(formatCardNumber('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(formatExpiry('1228'), '12/28');
  assert.equal(detectCardBrand('4242 4242 4242 4242'), 'visa');
  assert.equal(detectCardBrand('5555 5555 5555 4444'), 'mastercard');
  assert.equal(detectCardBrand('3782 822463 10005'), 'amex');
  assert.equal(isValidLuhn('4242 4242 4242 4242'), true);
  assert.equal(isValidLuhn('4242 4242 4242 4241'), false);
});

test('isValidExpiry accepts current/future months and rejects past or invalid months', () => {
  const ref = new Date(2026, 11, 19); // December 2026
  assert.equal(isValidExpiry('12/26', ref), true);
  assert.equal(isValidExpiry('01/27', ref), true);
  assert.equal(isValidExpiry('11/26', ref), false);
  assert.equal(isValidExpiry('13/28', ref), false);
  assert.equal(isValidExpiry('00/28', ref), false);
  assert.equal(isValidExpiry('2028', ref), false);
});

test('isValidLinkOrHandle validates URLs, domains, and @handles', () => {
  assert.equal(isValidLinkOrHandle('https://esempio.it'), true);
  assert.equal(isValidLinkOrHandle('www.esempio.it'), true);
  assert.equal(isValidLinkOrHandle('@tuobrand'), true);
  assert.equal(isValidLinkOrHandle('ciao'), false);
  assert.equal(isValidLinkOrHandle(''), false);
});

test('validateCheckoutForm accepts valid card submission and rejects missing fields', () => {
  const ref = new Date(2026, 11, 19);
  assert.deepEqual(validateCheckoutForm(BASE_VALID_CARD_INPUT, ref), {});

  const emptyErrors = validateCheckoutForm(
    {
      ...BASE_VALID_CARD_INPUT,
      businessName: '',
      email: 'invalid',
      phone: '123',
      socialOrWebsite: '',
      businessDescription: 'ciao',
      cardHolder: '',
      cardNumber: '4242 4242 4242 4241',
      cardExpiry: '01/25',
      cardCvc: '1',
      acceptTerms: false,
    },
    ref,
  );

  assert.ok(emptyErrors.businessName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.socialOrWebsite);
  assert.ok(emptyErrors.businessDescription);
  assert.ok(emptyErrors.cardHolder);
  assert.ok(emptyErrors.cardNumber);
  assert.ok(emptyErrors.cardExpiry);
  assert.ok(emptyErrors.cardCvc);
  assert.ok(emptyErrors.acceptTerms);
});

test('validateCheckoutForm skips card fields for Apple Pay and Google Pay', () => {
  const ref = new Date(2026, 11, 19);
  const errors = validateCheckoutForm(
    {
      ...BASE_VALID_CARD_INPUT,
      paymentMethod: 'apple_pay',
      cardHolder: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
    },
    ref,
  );
  assert.deepEqual(errors, {});
});

test('createOrderReceipt produces masked card summary and accurate plan totals', () => {
  const fixedNow = new Date('2026-12-19T10:00:00.000Z');
  const receipt = createOrderReceipt('growth', BASE_VALID_CARD_INPUT, fixedNow);
  assert.equal(receipt.planId, 'growth');
  assert.equal(receipt.planName, 'Growth');
  assert.equal(receipt.totals.netEur, 599);
  assert.equal(receipt.totals.grossEur, 730.78);
  assert.equal(receipt.paymentSummary, 'Visa •••• 4242');
  assert.match(receipt.orderId, /^QA-2026-\d{5}$/);
});

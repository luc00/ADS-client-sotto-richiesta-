import { useCallback, useEffect, useState } from 'react';
import type { LegalDocument, PlanId } from './data/plans';
import {
  loadReceiptFromStorage,
  saveReceiptToStorage,
  type OrderReceipt,
} from './utils/checkout';
import {
  getPrefersReducedMotion,
  shouldSkipOpenerOnLoad,
} from './utils/opener';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { CheckoutModal } from './components/CheckoutModal';
import { LegalModal } from './components/LegalModal';
import { UpbeatOpener } from './components/UpbeatOpener';

export default function App() {
  const [isIntroOpen, setIsIntroOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !shouldSkipOpenerOnLoad({
      prefersReducedMotion: getPrefersReducedMotion(),
      search: window.location.search,
    });
  });
  const [introRunId, setIntroRunId] = useState(0);

  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>('growth');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [viewingReceiptInModal, setViewingReceiptInModal] = useState<OrderReceipt | null>(
    null,
  );
  const [latestReceipt, setLatestReceipt] = useState<OrderReceipt | null>(null);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocument['id'] | null>(null);

  useEffect(() => {
    setLatestReceipt(loadReceiptFromStorage());
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIsIntroOpen(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIntroRunId((prev) => prev + 1);
    setIsIntroOpen(true);
  }, []);

  function openCheckoutForPlan(planId: PlanId) {
    setSelectedPlanId(planId);
    setViewingReceiptInModal(null);
    setIsCheckoutOpen(true);
  }

  function handleOpenReceipt() {
    if (!latestReceipt) return;
    setSelectedPlanId(latestReceipt.planId);
    setViewingReceiptInModal(latestReceipt);
    setIsCheckoutOpen(true);
  }

  function handleOrderConfirmed(receipt: OrderReceipt) {
    setLatestReceipt(receipt);
    setViewingReceiptInModal(receipt);
    saveReceiptToStorage(receipt);
  }

  return (
    <>
      <UpbeatOpener
        key={introRunId}
        isOpen={isIntroOpen}
        videoSrc="/upbeat-opener.mp4"
        onComplete={handleIntroComplete}
      />

      <div className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-foreground)]">
        <Header onSelectDefaultPlan={() => openCheckoutForPlan('growth')} />

        <main className="flex-1">
          <Hero latestReceipt={latestReceipt} onOpenReceipt={handleOpenReceipt} />
          <PricingSection onSelectPlan={openCheckoutForPlan} />
          <FaqSection />
        </main>

        <Footer
          onOpenLegal={setActiveLegalDoc}
          onReplayIntro={handleReplayIntro}
        />

        <CheckoutModal
          isOpen={isCheckoutOpen}
          selectedPlanId={selectedPlanId}
          initialReceipt={viewingReceiptInModal}
          onChangePlan={setSelectedPlanId}
          onOrderConfirmed={handleOrderConfirmed}
          onStartNewOrder={() => setViewingReceiptInModal(null)}
          onOpenLegal={setActiveLegalDoc}
          onClose={() => setIsCheckoutOpen(false)}
        />

        <LegalModal docId={activeLegalDoc} onClose={() => setActiveLegalDoc(null)} />
      </div>
    </>
  );
}

import { STUDIO_CONTACT, type LegalDocument } from '../data/plans';

interface FooterProps {
  onOpenLegal: (docId: LegalDocument['id']) => void;
  onReplayIntro: () => void;
}

export function Footer({ onOpenLegal, onReplayIntro }: FooterProps) {
  return (
    <footer className="bg-[var(--color-background)]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-[var(--color-border)] pb-6">
          <p className="text-xs leading-relaxed text-[var(--color-muted-foreground)]">
            {STUDIO_CONTACT.legalName} · P.IVA {STUDIO_CONTACT.vatNumber}
            <br />
            {STUDIO_CONTACT.address}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-xs text-[var(--color-muted-foreground)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {STUDIO_CONTACT.legalName} Tutti i diritti riservati.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onReplayIntro}
              className="hover:text-[var(--color-foreground)] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
            >
              Rivedi intro
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('termini')}
              className="hover:text-[var(--color-foreground)] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
            >
              Termini di servizio
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[var(--color-foreground)] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('cookie')}
              className="hover:text-[var(--color-foreground)] hover:underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
            >
              Cookie Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

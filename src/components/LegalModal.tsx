import { useEffect } from 'react';
import { X } from 'lucide-react';
import { LEGAL_DOCUMENTS, type LegalDocument } from '../data/plans';

interface LegalModalProps {
  docId: LegalDocument['id'] | null;
  onClose: () => void;
}

export function LegalModal({ docId, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docId) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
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
  }, [docId, onClose]);

  if (!docId) return null;
  const doc = LEGAL_DOCUMENTS[docId];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[oklch(17%_0.01_150/0.55)] p-4 animate-modal-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-md border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-xl sm:p-8 animate-modal-panel">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div>
            <h2
              id="legal-modal-title"
              className="font-display text-xl font-semibold text-[var(--color-foreground)]"
            >
              {doc.title}
            </h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              Ultimo aggiornamento: {doc.updatedAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Chiudi ${doc.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {doc.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="font-display text-sm font-semibold text-[var(--color-foreground)]">
                {section.heading}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex justify-end border-t border-[var(--color-border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded bg-[var(--color-primary)] px-5 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}

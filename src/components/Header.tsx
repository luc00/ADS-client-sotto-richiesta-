interface HeaderProps {
  onSelectDefaultPlan: () => void;
}

export function Header({ onSelectDefaultPlan }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[oklch(98.5%_0.008_140/0.92)] backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Essential single-line navigation, no logo */}
        <nav
          aria-label="Navigazione principale"
          className="flex items-center gap-5 sm:gap-8 text-sm font-medium text-[var(--color-muted-foreground)]"
        >
          <a
            href="#pacchetti"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--color-foreground)] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
          >
            Pacchetti
          </a>
          <a
            href="#faq"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--color-foreground)] hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] rounded-sm"
          >
            FAQ
          </a>
        </nav>

        <button
          type="button"
          onClick={onSelectDefaultPlan}
          className="inline-flex h-10 items-center justify-center rounded bg-[var(--color-primary)] px-4 sm:px-5 text-sm font-medium text-[var(--color-primary-foreground)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] focus-visible:ring-offset-2 cursor-pointer"
        >
          Inizia ora
        </button>
      </div>
    </header>
  );
}

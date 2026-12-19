export type OpenerTheme = 'dark' | 'mint' | 'light' | 'accent';

export interface OpenerSlide {
  id: string;
  text: string;
  sublabel?: string;
  durationMs: number;
  theme: OpenerTheme;
  /** CSS animation style variant for rhythmic variety */
  motion: 'slam' | 'wipe-up' | 'split' | 'zoom';
}

export const OPENER_SLIDES: OpenerSlide[] = [
  {
    id: 'clients',
    text: 'PIÙ CLIENTI.\nZERO SBATTI.',
    sublabel: 'Gestione completa',
    durationMs: 750,
    theme: 'dark',
    motion: 'slam',
  },
  {
    id: 'channels',
    text: 'META · TIKTOK\n· INSTAGRAM',
    sublabel: 'Campagne social',
    durationMs: 700,
    theme: 'mint',
    motion: 'wipe-up',
  },
  {
    id: 'speed',
    text: 'CAMPAGNE PRONTE\nIN 24/48H',
    sublabel: 'Creatività e setup inclusi',
    durationMs: 750,
    theme: 'light',
    motion: 'split',
  },
  {
    id: 'cta',
    text: 'SCEGLI IL PACCHETTO\nE PAGA ORA',
    sublabel: 'Nessun vincolo annuale',
    durationMs: 800,
    theme: 'accent',
    motion: 'zoom',
  },
];

/** Exit wipe/fade duration after the last slide completes */
export const OPENER_EXIT_MS = 450;

export function getSlidesDurationMs(slides: OpenerSlide[] = OPENER_SLIDES): number {
  return slides.reduce((sum, slide) => sum + slide.durationMs, 0);
}

export function getTotalOpenerDurationMs(
  slides: OpenerSlide[] = OPENER_SLIDES,
  exitMs: number = OPENER_EXIT_MS,
): number {
  return getSlidesDurationMs(slides) + exitMs;
}

export function getActiveSlideIndex(
  elapsedMs: number,
  slides: OpenerSlide[] = OPENER_SLIDES,
): number {
  if (slides.length === 0) return -1;
  if (elapsedMs < 0) return 0;

  let cursor = 0;
  for (let i = 0; i < slides.length; i++) {
    cursor += slides[i].durationMs;
    if (elapsedMs < cursor) return i;
  }
  return slides.length - 1;
}

export function getOpenerProgress(
  elapsedMs: number,
  slides: OpenerSlide[] = OPENER_SLIDES,
): number {
  const total = getSlidesDurationMs(slides);
  if (total <= 0) return 1;
  return Math.max(0, Math.min(1, elapsedMs / total));
}

export function shouldSkipOpenerOnLoad(options: {
  prefersReducedMotion: boolean;
  search?: string;
}): boolean {
  if (options.prefersReducedMotion) return true;
  if (!options.search) return false;
  const params = new URLSearchParams(options.search);
  return params.get('autostart') === '1' || params.get('skipIntro') === '1';
}

export function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

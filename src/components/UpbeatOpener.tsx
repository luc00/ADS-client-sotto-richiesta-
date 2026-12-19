import { useCallback, useEffect, useRef, useState } from 'react';
import {
  OPENER_EXIT_MS,
  OPENER_SLIDES,
  getActiveSlideIndex,
  getSlidesDurationMs,
  type OpenerSlide,
  type OpenerTheme,
} from '../utils/opener';
import { VideoOpener } from './VideoOpener';

export interface UpbeatOpenerProps {
  /** Controls whether the overlay is currently mounted and playing */
  isOpen: boolean;
  /** Optional path to an exported After Effects video (e.g. "/upbeat-opener.mp4") */
  videoSrc?: string;
  /** Optional custom slides sequence (defaults to OPENER_SLIDES) */
  slides?: OpenerSlide[];
  /** Called once the intro completes its exit animation or is skipped */
  onComplete: () => void;
}

interface ThemeStyle {
  bg: string;
  fg: string;
  muted: string;
  bar: string;
  track: string;
  stroke: string;
  shutterA: string;
  shutterB: string;
  flash: string;
  marqueeBorder: string;
  accentLine: string;
}

const THEME_CLASSES: Record<OpenerTheme, ThemeStyle> = {
  dark: {
    bg: 'bg-[var(--color-primary)]',
    fg: 'text-[var(--color-primary-foreground)]',
    muted: 'text-[oklch(93%_0.04_152/0.75)]',
    bar: 'bg-[var(--color-mint)]',
    track: 'bg-[oklch(93%_0.04_152/0.22)]',
    stroke: 'border-[oklch(93%_0.04_152/0.45)]',
    shutterA: 'bg-[var(--color-mint)]',
    shutterB: 'bg-[var(--color-mint-deep)]',
    flash: 'bg-[var(--color-mint)]',
    marqueeBorder: 'border-[oklch(93%_0.04_152/0.16)]',
    accentLine: 'bg-[var(--color-mint)]',
  },
  mint: {
    bg: 'bg-[var(--color-mint)]',
    fg: 'text-[var(--color-foreground)]',
    muted: 'text-[var(--color-secondary-foreground)]',
    bar: 'bg-[var(--color-primary)]',
    track: 'bg-[oklch(17%_0.01_150/0.16)]',
    stroke: 'border-[oklch(17%_0.01_150/0.35)]',
    shutterA: 'bg-[var(--color-primary)]',
    shutterB: 'bg-[var(--color-background)]',
    flash: 'bg-[var(--color-background)]',
    marqueeBorder: 'border-[oklch(17%_0.01_150/0.14)]',
    accentLine: 'bg-[var(--color-primary)]',
  },
  light: {
    bg: 'bg-[var(--color-background)]',
    fg: 'text-[var(--color-foreground)]',
    muted: 'text-[var(--color-muted-foreground)]',
    bar: 'bg-[var(--color-primary)]',
    track: 'bg-[oklch(17%_0.01_150/0.13)]',
    stroke: 'border-[var(--color-mint-deep)]',
    shutterA: 'bg-[var(--color-mint)]',
    shutterB: 'bg-[var(--color-primary)]',
    flash: 'bg-[var(--color-mint)]',
    marqueeBorder: 'border-[var(--color-border)]',
    accentLine: 'bg-[var(--color-mint-deep)]',
  },
  accent: {
    bg: 'bg-[var(--color-accent)]',
    fg: 'text-[var(--color-accent-foreground)]',
    muted: 'text-[var(--color-secondary-foreground)]',
    bar: 'bg-[var(--color-primary)]',
    track: 'bg-[oklch(17%_0.01_150/0.18)]',
    stroke: 'border-[oklch(17%_0.01_150/0.4)]',
    shutterA: 'bg-[var(--color-primary)]',
    shutterB: 'bg-[var(--color-background)]',
    flash: 'bg-[var(--color-background)]',
    marqueeBorder: 'border-[oklch(17%_0.01_150/0.16)]',
    accentLine: 'bg-[var(--color-primary)]',
  },
};

const MARQUEE_TEXT =
  'META ADS · TIKTOK ADS · INSTAGRAM · CAMPAGNE IN 24/48H · NESSUN VINCOLO · ';

function getWordMotionClass(motion: OpenerSlide['motion'], wordOrder: number): string {
  switch (motion) {
    case 'slam':
      return 'opener-word-slam';
    case 'wipe-up':
      return 'opener-word-wipe';
    case 'split':
      return wordOrder % 2 === 0 ? 'opener-word-split-l' : 'opener-word-split-r';
    case 'zoom':
      return 'opener-word-zoom';
  }
}

export function UpbeatOpener({
  isOpen,
  videoSrc,
  slides = OPENER_SLIDES,
  onComplete,
}: UpbeatOpenerProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [videoMode, setVideoMode] = useState<'probing' | 'playing' | 'fallback'>(
    videoSrc ? 'probing' : 'fallback',
  );
  const exitTimerRef = useRef<number | null>(null);
  const hasFinishedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    setIsExiting(true);
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, OPENER_EXIT_MS);
  }, [onComplete]);

  useEffect(() => {
    if (!isOpen) return;
    hasFinishedRef.current = false;
    setSlideIndex(0);
    setIsExiting(false);
    setVideoMode(videoSrc ? 'probing' : 'fallback');
  }, [isOpen, videoSrc]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [isOpen, finishIntro]);

  useEffect(() => {
    if (!isOpen || isExiting || videoMode === 'playing') return;

    const timeouts: number[] = [];
    let cursor = 0;

    for (let i = 1; i < slides.length; i++) {
      cursor += slides[i - 1].durationMs;
      const elapsed = cursor;
      timeouts.push(
        window.setTimeout(() => {
          setSlideIndex(getActiveSlideIndex(elapsed, slides));
        }, elapsed),
      );
    }

    const totalSlidesMs = getSlidesDurationMs(slides);
    timeouts.push(window.setTimeout(finishIntro, totalSlidesMs));

    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [isOpen, isExiting, videoMode, slides, finishIntro]);

  const handleVideoReady = useCallback(() => {
    setVideoMode('playing');
  }, []);

  const handleVideoFallback = useCallback(() => {
    setVideoMode('fallback');
  }, []);

  if (!isOpen) return null;

  const activeSlide = slides[slideIndex] ?? slides[0];
  const theme = THEME_CLASSES[activeSlide.theme];
  const lines = activeSlide.text.split('\n');
  let globalWordIdx = 0;

  return (
    <div
      data-testid="upbeat-opener"
      data-slide={slideIndex}
      data-state={isExiting ? 'exiting' : 'playing'}
      role="dialog"
      aria-modal="true"
      aria-label="Presentazione iniziale"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden transition-[transform,opacity] duration-[450ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        theme.bg
      } ${theme.fg} ${
        isExiting
          ? '-translate-y-full opacity-95 pointer-events-none'
          : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Optional After Effects MP4/WebM opener slot with instant coded fallback */}
      {videoSrc && videoMode !== 'fallback' && (
        <VideoOpener
          src={videoSrc}
          onReady={handleVideoReady}
          onFallback={handleVideoFallback}
          onEnded={finishIntro}
          onSkip={finishIntro}
        />
      )}

      {/* Coded upbeat kinetic opener */}
      {videoMode !== 'playing' && (
        <>
          {/* Layer 1: Beat flash + dual diagonal shutter wipes */}
          <div
            key={`fx-${activeSlide.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className={`opener-flash absolute inset-0 ${theme.flash}`} />
            <div
              className={`opener-shutter-a absolute -inset-y-10 left-0 w-[44%] ${theme.shutterA}`}
            />
            <div
              className={`opener-shutter-b absolute -inset-y-10 right-0 w-[26%] ${theme.shutterB}`}
              style={{ animationDelay: '45ms' }}
            />

            {/* Expanding geometric beat ring & rotating diamond */}
            <div
              className={`opener-ring-pulse absolute left-1/2 top-1/2 h-[340px] w-[340px] rounded-full border-2 sm:h-[520px] sm:w-[520px] ${theme.stroke}`}
            />
            <div
              className={`opener-diamond-spin absolute left-1/2 top-1/2 h-[220px] w-[220px] border sm:h-[360px] sm:w-[360px] ${theme.stroke}`}
            />
          </div>

          {/* Layer 2: Snapping corner viewfinder frame brackets */}
          <div
            key={`brackets-${activeSlide.id}`}
            aria-hidden="true"
            className="opener-bracket-snap pointer-events-none absolute inset-6 sm:inset-12 z-[5]"
          >
            <span className={`absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 ${theme.stroke}`} />
            <span className={`absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2 ${theme.stroke}`} />
            <span className={`absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 ${theme.stroke}`} />
            <span className={`absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 ${theme.stroke}`} />
          </div>

          {/* Top bar: subtle gliding ticker & discreet Skip button */}
          <div className="relative z-10 w-full">
            <div className={`overflow-hidden border-b py-1.5 ${theme.marqueeBorder}`} aria-hidden="true">
              <div className={`opener-marquee-left font-mono text-[10px] font-medium tracking-[0.16em] ${theme.muted}`}>
                <span className="whitespace-nowrap">{MARQUEE_TEXT.repeat(3)}</span>
                <span className="whitespace-nowrap">{MARQUEE_TEXT.repeat(3)}</span>
              </div>
            </div>

            <div className="mx-auto flex w-full max-w-5xl items-center justify-end px-5 pt-4 sm:px-8 sm:pt-5">

              <button
                type="button"
                onClick={finishIntro}
                className={`inline-flex h-9 items-center justify-center rounded border px-3.5 text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)] ${
                  activeSlide.theme === 'dark'
                    ? 'border-[oklch(93%_0.04_152/0.32)] text-[var(--color-primary-foreground)] hover:bg-[oklch(93%_0.04_152/0.14)]'
                    : 'border-[oklch(17%_0.01_150/0.25)] text-[var(--color-foreground)] hover:bg-[oklch(17%_0.01_150/0.08)]'
                }`}
              >
                Salta intro
              </button>
            </div>
          </div>

          {/* Center staggered kinetic headline stage */}
          <div
            key={`stage-${activeSlide.id}`}
            className="opener-stage-pulse relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 text-center sm:px-8"
          >
            {activeSlide.sublabel && (
              <p
                className={`opener-sublabel-in mb-4 text-xs font-semibold uppercase tracking-[0.2em] sm:text-sm ${theme.muted}`}
              >
                {activeSlide.sublabel}
              </p>
            )}

            <h2 className="font-display text-[clamp(2.3rem,8.4vw,6rem)] font-bold leading-[0.98] tracking-[-0.03em]">
              {lines.map((line, lineIdx) => (
                <span key={`${activeSlide.id}-line-${lineIdx}`} className="block">
                  {line.split(' ').map((word, wIdx) => {
                    const currentIdx = globalWordIdx++;
                    const motionClass = getWordMotionClass(activeSlide.motion, currentIdx);
                    const delayMs = currentIdx * 52;
                    return (
                      <span
                        key={`${activeSlide.id}-${lineIdx}-${wIdx}`}
                        className={`${motionClass} mr-[0.24em] last:mr-0`}
                        style={{ animationDelay: `${delayMs}ms` }}
                      >
                        {word}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h2>

            {/* Drawing kinetic underline bar below headline */}
            <div
              aria-hidden="true"
              className={`opener-underline-draw mt-5 h-[4px] w-32 sm:w-52 rounded-full ${theme.accentLine}`}
            />
          </div>

          {/* Bottom upbeat timeline progress bar & counter-direction ticker */}
          <div className="relative z-10 w-full">
            <div className="mx-auto w-full max-w-5xl px-5 pb-4 sm:px-8 sm:pb-5">
              <div className="grid grid-cols-4 gap-2" aria-hidden="true">
                {slides.map((slide, idx) => {
                  const isPast = idx < slideIndex;
                  const isCurrent = idx === slideIndex;
                  return (
                    <div
                      key={slide.id}
                      className={`h-[3px] w-full overflow-hidden rounded-full ${theme.track}`}
                    >
                      <div
                        className={`h-full w-full origin-left ${theme.bar} ${
                          isPast
                            ? 'scale-x-100'
                            : isCurrent
                              ? 'opener-bar-fill'
                              : 'scale-x-0'
                        }`}
                        style={
                          isCurrent
                            ? { animationDuration: `${slide.durationMs}ms` }
                            : undefined
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={`overflow-hidden border-t py-1.5 ${theme.marqueeBorder}`} aria-hidden="true">
              <div className={`opener-marquee-right font-mono text-[10px] font-medium tracking-[0.16em] ${theme.muted}`}>
                <span className="whitespace-nowrap">{MARQUEE_TEXT.repeat(3)}</span>
                <span className="whitespace-nowrap">{MARQUEE_TEXT.repeat(3)}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

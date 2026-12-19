import { useEffect, useRef, useState } from 'react';

export interface VideoOpenerProps {
  /** Path to exported After Effects video (e.g. "/upbeat-opener.mp4" or "/upbeat-opener.webm") */
  src: string;
  /** Optional poster or background color while checking readiness */
  className?: string;
  /** Maximum time to wait for video metadata/playback before falling back to coded intro */
  loadTimeoutMs?: number;
  /** Fired when the video finishes playing naturally */
  onEnded: () => void;
  /** Fired when the video is ready and starts playing (hides coded fallback underneath) */
  onReady?: () => void;
  /** Fired when the video fails to load, stalls, or cannot autoplay */
  onFallback: () => void;
  /** Triggered when the user clicks "Salta intro" */
  onSkip?: () => void;
}

/**
 * Optional MP4/WebM opener slot designed to drop in an After Effects export
 * without refactoring the landing page layout.
 * If the file is missing, fails to decode, or exceeds loadTimeoutMs, it calls
 * `onFallback()` automatically so the coded React/CSS opener runs seamlessly.
 */
export function VideoOpener({
  src,
  className = '',
  loadTimeoutMs = 450,
  onEnded,
  onReady,
  onFallback,
  onSkip,
}: VideoOpenerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const settledRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    settledRef.current = false;
    setIsPlaying(false);

    const video = videoRef.current;
    if (!video || !src) {
      onFallback();
      return;
    }

    let timeoutId: number | undefined;

    function triggerFallback() {
      if (settledRef.current) return;
      settledRef.current = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      onFallback();
    }

    function markReady() {
      if (settledRef.current) return;
      settledRef.current = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      setIsPlaying(true);
      onReady?.();
    }

    timeoutId = window.setTimeout(() => {
      if (video.readyState < 2 || video.paused) {
        triggerFallback();
      }
    }, loadTimeoutMs);

    const handleCanPlay = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(markReady).catch(triggerFallback);
      } else {
        markReady();
      }
    };

    const handlePlaying = () => markReady();
    const handleError = () => triggerFallback();
    const handleEnded = () => onEnded();

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);

    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);
    };
  }, [src, loadTimeoutMs, onEnded, onFallback, onReady]);

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-200 ${
        isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      } ${className}`}
      aria-hidden={!isPlaying}
    >
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        autoPlay
        preload="metadata"
        className="h-full w-full object-cover"
      />
      {isPlaying && onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-5 top-5 z-10 inline-flex h-9 items-center justify-center rounded border border-[oklch(97%_0.02_150/0.35)] bg-[oklch(17%_0.01_150/0.65)] px-3.5 text-xs font-medium tracking-[0.04em] text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-mint-deep)]"
        >
          Salta intro
        </button>
      )}
    </div>
  );
}

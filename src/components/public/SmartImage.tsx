import { useEffect, useState } from 'react';
import { resolveAssetPath } from '../../lib/assets';

interface SmartImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  /** Text shown on the placeholder when the image is missing or fails to load. */
  label?: string;
  eager?: boolean;
  fit?: 'cover' | 'contain';
}

/**
 * Renders `/assets/...` paths or URLs reliably. If the file is missing (e.g. you
 * have not exported it into /assets yet) a calm drawing-sheet placeholder is shown
 * instead of a broken image icon.
 */
export default function SmartImage({ src, alt, className = '', label, eager, fit = 'cover' }: SmartImageProps) {
  const resolved = resolveAssetPath(src);
  const [failed, setFailed] = useState(!resolved);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(!resolved);
    setLoaded(false);
  }, [resolved]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex items-end overflow-hidden bg-ink/[0.045] ${className}`}
        style={{
          backgroundImage:
            'linear-gradient(rgb(var(--line) / 0.55) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.55) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <svg className="absolute inset-0 h-full w-full text-line" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden>
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative m-3 max-w-[85%] rounded bg-paper/90 px-2 py-1 font-mono text-[10px] uppercase leading-tight tracking-wider text-muted">
          {label ?? 'Image pending'}
          {src ? <span className="mt-0.5 block truncate normal-case tracking-normal opacity-70">{src}</span> : null}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-ink/[0.045] ${className}`}>
      <img
        src={resolved}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full transition-opacity duration-500 ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

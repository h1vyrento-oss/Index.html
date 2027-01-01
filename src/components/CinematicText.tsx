import React from 'react';

interface CinematicTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  goldSweep?: boolean;
  /** Render split characters for staggered 3D reveal on headings */
  splitChars?: boolean;
}

/**
 * Accessible 3D heading component supporting staggered character reveals
 * and gold light sweeps when triggered by GSAP ScrollTrigger.
 */
export function CinematicText({
  text,
  as = 'h2',
  className = '',
  goldSweep = true,
  splitChars = true,
}: CinematicTextProps) {
  const Tag = as;

  if (!splitChars) {
    return (
      <Tag
        data-cine-heading
        className={`${className} ${goldSweep ? 'gold-sweep-text' : ''}`}
      >
        {text}
      </Tag>
    );
  }

  const words = text.split(' ');

  return (
    <Tag
      data-cine-heading
      aria-label={text}
      className={`perspective-stage ${className}`}
    >
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0"
          aria-hidden="true"
        >
          {Array.from(word).map((char, cIdx) => (
            <span
              key={`${char}-${cIdx}`}
              className={`cine-char inline-block will-change-transform ${
                goldSweep ? 'gold-sweep-text' : ''
              }`}
            >
              {char}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

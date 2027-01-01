import React, { useRef, useState } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  featured?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

/**
 * Interactive mouse-following 3D perspective card with gold edge glow.
 * Uses compositor-only transforms and avoids backdrop-filter for smooth frame pacing.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 6.5,
  featured = false,
  onClick,
  style,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  }

  const Tag = onClick ? 'button' : 'div';

  return (
    <div
      ref={cardRef}
      data-cine-card
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: tilt.active
          ? `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(8px)`
          : 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
        transition: tilt.active
          ? 'transform 120ms ease-out'
          : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
        ...style,
      }}
      className={`relative rounded-xl will-change-transform ${
        featured ? 'gold-border-animated' : ''
      } ${className}`}
    >
      {/* Mouse-tracking gold radial illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(245, 219, 140, 0.14), transparent 55%)`,
        }}
      />

      {/* Mouse-tracking gold rim sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          boxShadow: 'inset 0 0 0 1px rgba(245, 219, 140, 0.36)',
        }}
      />

      <Tag
        {...(onClick ? { type: 'button', onClick } : {})}
        className={`relative z-10 h-full w-full text-left rounded-[inherit] ${
          onClick ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f5db8c] focus-visible:outline-offset-2' : ''
        }`}
      >
        {children}
      </Tag>
    </div>
  );
}

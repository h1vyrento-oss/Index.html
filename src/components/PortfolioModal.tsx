import React, { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PortfolioItem } from '../data/agencyContent';

interface PortfolioModalProps {
  item: PortfolioItem | null;
  onClose: () => void;
  onRequestSimilar: (title: string) => void;
}

export function PortfolioModal({ item, onClose, onRequestSimilar }: PortfolioModalProps) {
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040406]/86 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="gold-border-animated relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-[#0d0e14] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#070709]/85 text-[#f2f0ea] transition-colors hover:border-[#d4af37] hover:text-[#f5db8c]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media header with fallback gradient */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#161822] via-[#0c0d12] to-[#1a150b]">
          <img
            src={item.image}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0d0e14] via-[#0d0e14]/25 to-transparent"
          />
          <div className="absolute bottom-5 left-6 right-6 md:bottom-7 md:left-8">
            <div className="mb-2 flex items-center gap-2 font-mono text-xs text-[#f5db8c]">
              <span>{item.index}</span>
              <span aria-hidden="true">·</span>
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{item.year}</span>
            </div>
            <h3
              id="portfolio-modal-title"
              className="font-display text-2xl font-semibold text-[#f2f0ea] md:text-4xl"
            >
              {item.title}
            </h3>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-7 p-6 md:p-8">
          <p className="max-w-2xl text-[15px] leading-relaxed text-[#c6c8d1]">
            {item.summary}
          </p>

          <div className="grid grid-cols-3 gap-4 border-y border-white/10 py-5">
            {item.metrics.map((m) => (
              <div key={m.label}>
                <div className="font-mono text-xl font-medium tabular-nums text-[#f5db8c] md:text-2xl">
                  {m.value}
                </div>
                <div className="mt-1 text-xs text-[#9ca0ad]">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="font-display text-sm font-semibold text-[#f2f0ea]">
                The Challenge
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#9ca0ad]">
                {item.challenge}
              </p>
            </div>
            <div>
              <h4 className="font-display text-sm font-semibold text-[#f2f0ea]">
                Our Architecture
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#9ca0ad]">
                {item.solution}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <span className="font-mono text-xs text-[#9ca0ad]">{item.stack}</span>
            <button
              type="button"
              onClick={() => onRequestSimilar(item.title)}
              className="gold-btn inline-flex cursor-pointer items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Build Something Similar</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

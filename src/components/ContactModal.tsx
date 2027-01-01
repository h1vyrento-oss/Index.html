import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';

interface ContactModalProps {
  open: boolean;
  presetTopic?: string;
  onClose: () => void;
}

export function ContactModal({ open, presetTopic = '', onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState(presetTopic || 'Cinematic 3D Flagship');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (presetTopic) setScope(presetTopic);
  }, [presetTopic]);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter your name and a valid email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  }

  function handleCloseReset() {
    setSubmitted(false);
    setError('');
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040406]/86 p-4"
      onClick={handleCloseReset}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="gold-border-animated relative w-full max-w-lg rounded-2xl bg-[#0d0e14] p-6 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] md:p-8"
      >
        <button
          type="button"
          onClick={handleCloseReset}
          aria-label="Close project brief dialog"
          className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#070709] text-[#f2f0ea] hover:border-[#d4af37] hover:text-[#f5db8c]"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#d4af37]/15 text-[#f5db8c]">
              <Check className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#f2f0ea]">
              Brief received
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#9ca0ad]">
              Thank you, {name}. Our H1 VYRENTO team will review your {scope} brief
              and reply to {email} within one business day.
            </p>
            <button
              type="button"
              onClick={handleCloseReset}
              className="gold-btn mt-6 cursor-pointer rounded-lg px-6 py-2.5 text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="font-mono text-xs text-[#f5db8c]">Start a Project</p>
            <h3
              id="brief-modal-title"
              className="mt-2 font-display text-2xl font-semibold text-[#f2f0ea]"
            >
              Tell us about your next website
            </h3>
            <p className="mt-2 text-sm text-[#9ca0ad]">
              Share a quick overview and we will reply with timeline and scope guidance.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs text-[#c6c8d1]" htmlFor="modal-name">
                  Full Name
                </label>
                <input
                  id="modal-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="gold-input w-full rounded-lg px-3.5 py-2.5 text-sm text-[#f2f0ea] placeholder:text-[#5c606e]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#c6c8d1]" htmlFor="modal-email">
                  Work Email
                </label>
                <input
                  id="modal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="gold-input w-full rounded-lg px-3.5 py-2.5 text-sm text-[#f2f0ea] placeholder:text-[#5c606e]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#c6c8d1]" htmlFor="modal-scope">
                  Focus Area
                </label>
                <input
                  id="modal-scope"
                  type="text"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="gold-input w-full rounded-lg px-3.5 py-2.5 text-sm text-[#f2f0ea]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#c6c8d1]" htmlFor="modal-msg">
                  Project Goals
                </label>
                <textarea
                  id="modal-msg"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Timeline, reference sites, or key features..."
                  className="gold-input w-full resize-none rounded-lg px-3.5 py-2.5 text-sm text-[#f2f0ea] placeholder:text-[#5c606e]"
                />
              </div>

              {error && <p className="text-xs text-[#f5b041]">{error}</p>}

              <button
                type="submit"
                className="gold-btn w-full cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold"
              >
                Send Project Brief
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

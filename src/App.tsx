import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Check,
  Compass,
  Globe,
  Layers,
  Mail,
  MapPin,
  Shield,
  Zap,
} from 'lucide-react';
import { initCinematicAnimations } from './animations/cinematicMotion';
import { CinematicText } from './components/CinematicText';
import { ContactModal } from './components/ContactModal';
import { HeroSection } from './components/HeroSection';
import { PortfolioModal } from './components/PortfolioModal';
import { TiltCard } from './components/TiltCard';
import {
  AGENCY_SERVICES,
  PORTFOLIO_ITEMS,
  PRICING_TIERS,
  PROCESS_STEPS,
  PortfolioItem,
  ServiceItem,
} from './data/agencyContent';
import { mountAmbientGoldField } from './three/AmbientGoldField';

function ServiceIcon({ icon }: { icon: ServiceItem['icon'] }) {
  const cls =
    'h-5 w-5 text-[#f5db8c] transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6';
  switch (icon) {
    case 'globe':
      return <Globe className={cls} />;
    case 'box':
      return <Box className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
  }
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const particleRef = useRef<HTMLDivElement>(null);

  const [activeStep, setActiveStep] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioItem | null>(null);
  const [briefModalOpen, setBriefModalOpen] = useState(false);
  const [briefTopic, setBriefTopic] = useState('Cinematic 3D Flagship');

  // Inline contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formBudget, setFormBudget] = useState('$7,800 · Cinematic 3D Flagship');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [formSent, setFormSent] = useState(false);

  // Mount ambient gold particle depth field across the entire website
  useEffect(() => {
    const host = particleRef.current;
    if (!host) return;
    try {
      return mountAmbientGoldField(host);
    } catch {
      return undefined;
    }
  }, []);

  // Initialize global GSAP + ScrollTrigger choreography
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cleanup = initCinematicAnimations(root, {
      onActiveProcessStep: (idx) => setActiveStep(idx),
    });
    return cleanup;
  }, []);

  // Track sticky header surface state
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 36);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function openBrief(topic = 'Cinematic 3D Flagship') {
    setBriefTopic(topic);
    setBriefModalOpen(true);
  }

  function handleInlineSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setFormError('Please provide your name and a valid email address.');
      return;
    }
    setFormError('');
    setFormSent(true);
  }

  function scrollToId(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#070709] text-[#f2f0ea]">
      {/* Global Three.js Floating Gold Particle Field */}
      <div
        ref={particleRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-80"
      />

      {/* Clean 3-Zone Top Bar Contract (No backdrop-blur over WebGL) */}
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-300 ${
          scrolled
            ? 'border-[#d4af37]/18 bg-[#070709]/95'
            : 'border-transparent bg-[#070709]/55'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-8 px-6 md:px-10">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#hero"
            className="font-display text-lg font-semibold tracking-[0.06em] text-[#f2f0ea] transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
          >
            H1 VYRENTO
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-[#b5b8c4] md:flex"
          >
            <a
              href="#services"
              className="transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              Services
            </a>
            <a
              href="#work"
              className="transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              Work
            </a>
            <a
              href="#process"
              className="transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              Process
            </a>
            <a
              href="#pricing"
              className="transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
            <a
              href="#contact"
              className="transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => openBrief('Cinematic 3D Flagship')}
              className="gold-btn cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Start Project
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* 1. Full-Viewport 3D Laptop & Cloud Nodes Hero */}
        <HeroSection
          onStartProject={() => openBrief('Cinematic 3D Flagship')}
          onExploreWork={() => scrollToId('work')}
        />

        {/* Subtle Architectural Proof Strip */}
        <section className="relative border-y border-white/8 bg-[#0b0c11]/70">
          <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-8 px-6 py-10 md:grid-cols-4 md:px-10">
            {[
              { value: '48+', label: 'Flagship web launches delivered' },
              { value: '0.9s', label: 'Median first contentful paint' },
              { value: '60 fps', label: 'Target WebGL motion budget' },
              { value: '98%', label: 'Client retention after launch' },
            ].map((stat) => (
              <div key={stat.label} data-cine-copy>
                <div className="font-mono text-2xl font-medium tabular-nums text-[#f5db8c] md:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs leading-snug text-[#9ca0ad]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. SERVICES SECTION — 3D Depth & Mouse-Following Tilt Cards */}
        <section
          id="services"
          data-cine-section
          className="perspective-stage relative overflow-hidden py-24 md:py-32"
        >
          <div
            data-section-glow
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-[460px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.14),transparent_68%)]"
          />

          <div
            data-cine-stage
            className="relative mx-auto max-w-[1280px] px-6 md:px-10"
          >
            <div className="max-w-2xl">
              <p
                data-cine-copy
                className="font-mono text-xs tracking-[0.12em] text-[#f5db8c]/85"
              >
                01. Agency Capabilities
              </p>
              <CinematicText
                text="Engineering depth behind every frame."
                as="h2"
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.02em]"
              />
              <p
                data-cine-copy
                className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#a8abb8]"
              >
                From custom WebGL scenes to edge-deployed React architectures,
                every capability is engineered for visual authority and measurable
                conversion performance.
              </p>
            </div>

            <div
              data-cine-card-group
              className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {AGENCY_SERVICES.map((service, idx) => (
                <TiltCard
                  key={service.id}
                  maxTilt={6}
                  style={{ animationDelay: `${idx * 0.45}s` }}
                  className="group border border-white/10 bg-[#0d0f15]/92 transition-colors hover:border-[#d4af37]/40"
                >
                  <div className="flex h-full flex-col justify-between p-7">
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#d4af37]/25 bg-[#151720]">
                          <ServiceIcon icon={service.icon} />
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[#9ca0ad]">
                          {service.index}
                        </span>
                      </div>

                      <h3 className="mt-6 font-display text-xl font-semibold text-[#f2f0ea]">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#a8abb8]">
                        {service.summary}
                      </p>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-4 font-mono text-[11px] text-[#9ca0ad]">
                      <span>{service.deliverables}</span>
                      <span className="text-[#f5db8c]">{service.metric}</span>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* 3. PORTFOLIO & DEMO CONCEPTS — Floating 3D Horizontal Parallax */}
        <section
          id="work"
          data-cine-section
          className="perspective-stage relative overflow-hidden border-t border-white/8 bg-[#090a0e]/85 py-24 md:py-32"
        >
          <div
            data-section-glow
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-1/4 h-[520px] w-[720px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.11),transparent_68%)]"
          />

          <div
            data-cine-stage
            className="relative mx-auto max-w-[1280px] px-6 md:px-10"
          >
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p
                  data-cine-copy
                  className="font-mono text-xs tracking-[0.12em] text-[#f5db8c]/85"
                >
                  02. Selected Work &amp; Concepts
                </p>
                <CinematicText
                  text="Floating previews built to convert."
                  as="h2"
                  className="mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.02em]"
                />
              </div>
              <p
                data-cine-copy
                className="max-w-sm text-sm leading-relaxed text-[#a8abb8]"
              >
                Click any project frame to inspect its architecture, performance
                outcomes, and design approach.
              </p>
            </div>

            <div
              data-cine-card-group
              className="mt-14 grid gap-8 md:grid-cols-2"
            >
              {PORTFOLIO_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  data-portfolio-parallax
                  className={idx % 2 === 1 ? 'md:mt-10' : ''}
                >
                  <TiltCard
                    maxTilt={5}
                    onClick={() => setSelectedPortfolio(item)}
                    className="group overflow-hidden border border-white/10 bg-[#0d0f15] transition-colors hover:border-[#d4af37]/45"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#171923] via-[#0d0e14] to-[#1c160b]">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0d0f15] via-transparent to-transparent"
                      />
                    </div>

                    <div className="flex items-start justify-between gap-4 p-6 md:p-7">
                      <div>
                        <div className="flex items-center gap-2 font-mono text-xs text-[#9ca0ad]">
                          <span className="text-[#f5db8c]">{item.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.year}</span>
                        </div>
                        <h3 className="mt-2 font-display text-xl font-semibold text-[#f2f0ea] transition-colors group-hover:text-[#f5db8c] md:text-2xl">
                          {item.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#a8abb8]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-[#f2f0ea] transition-all duration-300 group-hover:border-[#d4af37] group-hover:bg-[#d4af37] group-hover:text-[#070709]">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </div>
                  </TiltCard>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. PROCESS TIMELINE — Animated Gold Energy Conduit */}
        <section
          id="process"
          data-cine-section
          className="perspective-stage relative overflow-hidden border-t border-white/8 py-24 md:py-32"
        >
          <div
            data-section-glow
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/3 h-[500px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.12),transparent_68%)]"
          />

          <div
            data-cine-stage
            className="relative mx-auto max-w-[1280px] px-6 md:px-10"
          >
            <div className="grid gap-14 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28">
                  <p
                    data-cine-copy
                    className="font-mono text-xs tracking-[0.12em] text-[#f5db8c]/85"
                  >
                    03. Delivery Architecture
                  </p>
                  <CinematicText
                    text="A synchronized five-week build path."
                    as="h2"
                    className="mt-3 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.02em]"
                  />
                  <p
                    data-cine-copy
                    className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#a8abb8]"
                  >
                    Every milestone ships as a reviewable staging build—keeping
                    motion choreography, performance budgets, and copy tightly
                    aligned.
                  </p>

                  <div className="mt-8 border-t border-white/10 pt-5 font-mono text-xs text-[#9ca0ad]">
                    <span className="text-[#f5db8c]">Active Stage:</span>{' '}
                    {PROCESS_STEPS[activeStep]?.number} ·{' '}
                    {PROCESS_STEPS[activeStep]?.title}
                  </div>
                </div>
              </div>

              <div data-process-timeline className="relative lg:col-span-7">
                {/* Base Track Conduit */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-6 left-[23px] top-6 w-px bg-white/12"
                />
                {/* Scrubbed Gold Energy Fill */}
                <div
                  data-process-conduit-fill
                  aria-hidden="true"
                  className="absolute bottom-6 left-[23px] top-6 w-[2px] -translate-x-[0.5px] bg-gradient-to-b from-[#f5db8c] via-[#d4af37] to-[#f5db8c] shadow-[0_0_16px_rgba(212,175,55,0.65)]"
                />
                {/* Flowing pulse beam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-6 left-[22px] top-6 w-[3px] overflow-hidden"
                >
                  <div className="animate-energy-flow h-24 w-full bg-gradient-to-b from-transparent via-[#fff3c4] to-transparent" />
                </div>

                <div className="space-y-8">
                  {PROCESS_STEPS.map((step, idx) => {
                    const isActive = idx === activeStep;
                    return (
                      <div
                        key={step.id}
                        data-process-step
                        onMouseEnter={() => setActiveStep(idx)}
                        className="relative flex items-start gap-6 md:gap-8"
                      >
                        {/* 3D Numbered Monolith */}
                        <div
                          className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border font-mono text-sm font-medium tabular-nums transition-all duration-300 ${
                            isActive
                              ? 'border-[#f5db8c] bg-[#1a160c] text-[#f5db8c] shadow-[0_0_24px_-4px_rgba(212,175,55,0.65)] scale-105'
                              : 'border-white/15 bg-[#0d0f15] text-[#9ca0ad]'
                          }`}
                        >
                          {step.number}
                        </div>

                        <div
                          className={`flex-1 rounded-xl border p-6 transition-all duration-300 md:p-7 ${
                            isActive
                              ? 'border-[#d4af37]/42 bg-[#12131a]'
                              : 'border-white/8 bg-[#0c0e13]/90 hover:border-white/18'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-xl font-semibold text-[#f2f0ea]">
                              {step.title}
                            </h3>
                            <span className="font-mono text-xs text-[#f5db8c]">
                              {step.duration}
                            </span>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#a8abb8]">
                            {step.description}
                          </p>
                          <div className="mt-4 font-mono text-xs text-[#8f94a3]">
                            Output · {step.artifact}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. PRICING SECTION — 3D Entrance & Gold Border Shimmer */}
        <section
          id="pricing"
          data-cine-section
          className="perspective-stage relative overflow-hidden border-t border-white/8 bg-[#090a0e]/85 py-24 md:py-32"
        >
          <div
            data-section-glow
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-[440px] w-[860px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.12),transparent_68%)]"
          />

          <div
            data-cine-stage
            className="relative mx-auto max-w-[1280px] px-6 md:px-10"
          >
            <div className="mx-auto max-w-2xl text-center">
              <p
                data-cine-copy
                className="font-mono text-xs tracking-[0.12em] text-[#f5db8c]/85"
              >
                04. Investment Tiers
              </p>
              <CinematicText
                text="Transparent scope for ambitious teams."
                as="h2"
                className="mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.02em]"
              />
              <p
                data-cine-copy
                className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-[#a8abb8]"
              >
                Fixed-milestone delivery with full source ownership, responsive
                engineering, and performance tuning included.
              </p>
            </div>

            <div
              data-cine-card-group
              className="mt-14 grid items-stretch gap-6 lg:grid-cols-3"
            >
              {PRICING_TIERS.map((tier) => (
                <TiltCard
                  key={tier.id}
                  maxTilt={5}
                  featured={tier.featured}
                  className={`flex flex-col border ${
                    tier.featured
                      ? 'border-transparent bg-[#12131b] shadow-[0_24px_70px_-24px_rgba(212,175,55,0.3)]'
                      : 'border-white/10 bg-[#0d0f15]'
                  }`}
                >
                  <div className="flex h-full flex-col justify-between p-7 md:p-8">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-semibold text-[#f2f0ea]">
                          {tier.name}
                        </h3>
                        {tier.featured && (
                          <span className="font-mono text-[11px] text-[#f5db8c]">
                            Signature
                          </span>
                        )}
                      </div>

                      <div className="mt-5 flex items-baseline gap-2">
                        <span className="font-display text-4xl font-semibold tabular-nums tracking-tight text-[#f2f0ea]">
                          {tier.price}
                        </span>
                        <span className="text-xs text-[#9ca0ad]">
                          {tier.cadence}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[#a8abb8]">
                        {tier.description}
                      </p>

                      <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                        {tier.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-sm text-[#d4d6de]"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af37]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBrief(tier.name)}
                      className={`mt-8 w-full cursor-pointer rounded-lg px-5 py-3 text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                        tier.featured
                          ? 'gold-btn'
                          : 'border border-white/15 bg-[#151721] text-[#f2f0ea] hover:border-[#d4af37]/50 hover:text-[#f5db8c]'
                      }`}
                    >
                      {tier.ctaLabel}
                    </button>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>

        {/* 6. IMMERSIVE CONTACT SECTION */}
        <section
          id="contact"
          data-cine-section
          className="perspective-stage relative overflow-hidden border-t border-white/8 py-24 md:py-32"
        >
          <div
            data-section-glow
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.14),transparent_68%)]"
          />

          <div
            data-cine-stage
            className="relative mx-auto max-w-[1280px] px-6 md:px-10"
          >
            <div className="grid items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p
                    data-cine-copy
                    className="font-mono text-xs tracking-[0.12em] text-[#f5db8c]/85"
                  >
                    05. Contact Studio
                  </p>
                  <CinematicText
                    text="Launch something unforgettable."
                    as="h2"
                    className="mt-3 font-display text-[clamp(2rem,3.8vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.02em]"
                  />
                  <p
                    data-cine-copy
                    className="mt-4 max-w-md text-[15px] leading-relaxed text-[#a8abb8]"
                  >
                    Tell us about your brand, desired launch window, and goals.
                    Every inquiry receives a direct response from our engineering
                    lead within one business day.
                  </p>
                </div>

                <div className="mt-10 space-y-4 border-t border-white/10 pt-6 text-sm text-[#c6c8d1]">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-[#d4af37]" />
                    <span>hello@h1vyrento.studio</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-[#d4af37]" />
                    <span>Remote-First · Global Edge Delivery</span>
                  </div>
                </div>
              </div>

              <div data-cine-card-group className="lg:col-span-7">
                <div
                  data-cine-card
                  className="gold-border-animated rounded-2xl bg-[#0d0f15] p-7 md:p-9"
                >
                  {formSent ? (
                    <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#d4af37]/15 text-[#f5db8c]">
                        <Check className="h-6 w-6" />
                      </div>
                      <h3 className="font-display text-2xl font-semibold text-[#f2f0ea]">
                        Message sent to H1 VYRENTO
                      </h3>
                      <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#a8abb8]">
                        Thank you, {formName}. We received your inquiry for{' '}
                        {formBudget} and will reach out to {formEmail} shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFormSent(false);
                          setFormName('');
                          setFormEmail('');
                          setFormMessage('');
                        }}
                        className="mt-6 cursor-pointer rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#f2f0ea] transition-colors hover:border-[#d4af37]/50 hover:text-[#f5db8c]"
                      >
                        Send Another Inquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleInlineSubmit} className="space-y-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="contact-name"
                            className="mb-1.5 block text-xs text-[#c6c8d1]"
                          >
                            Your Name
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            placeholder="Jordan Blake"
                            className="gold-input w-full rounded-lg px-4 py-3 text-sm text-[#f2f0ea] placeholder:text-[#5c606e]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="contact-email"
                            className="mb-1.5 block text-xs text-[#c6c8d1]"
                          >
                            Email Address
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            value={formEmail}
                            onChange={(e) => setFormEmail(e.target.value)}
                            placeholder="jordan@studio.com"
                            className="gold-input w-full rounded-lg px-4 py-3 text-sm text-[#f2f0ea] placeholder:text-[#5c606e]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-budget"
                          className="mb-1.5 block text-xs text-[#c6c8d1]"
                        >
                          Preferred Package
                        </label>
                        <select
                          id="contact-budget"
                          value={formBudget}
                          onChange={(e) => setFormBudget(e.target.value)}
                          className="gold-input w-full rounded-lg px-4 py-3 text-sm text-[#f2f0ea]"
                        >
                          <option value="$3,500 · Launch Foundation">
                            $3,500 · Launch Foundation
                          </option>
                          <option value="$7,800 · Cinematic 3D Flagship">
                            $7,800 · Cinematic 3D Flagship
                          </option>
                          <option value="Custom · Enterprise Platform">
                            Custom · Enterprise Platform
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="mb-1.5 block text-xs text-[#c6c8d1]"
                        >
                          Project Overview
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          value={formMessage}
                          onChange={(e) => setFormMessage(e.target.value)}
                          placeholder="Share your website goals, references, or target launch date..."
                          className="gold-input w-full resize-none rounded-lg px-4 py-3 text-sm text-[#f2f0ea] placeholder:text-[#5c606e]"
                        />
                      </div>

                      {formError && (
                        <p className="text-xs text-[#f5b041]">{formError}</p>
                      )}

                      <button
                        type="submit"
                        className="gold-btn w-full cursor-pointer rounded-lg px-6 py-3.5 text-sm font-semibold"
                      >
                        Request Discovery Call
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#060608] py-12">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center md:px-10">
          <div className="font-display text-base font-semibold tracking-[0.06em] text-[#f2f0ea]">
            H1 VYRENTO
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9ca0ad]">
            <a href="#services" className="hover:text-[#f5db8c]">
              Services
            </a>
            <a href="#work" className="hover:text-[#f5db8c]">
              Work
            </a>
            <a href="#process" className="hover:text-[#f5db8c]">
              Process
            </a>
            <a href="#pricing" className="hover:text-[#f5db8c]">
              Pricing
            </a>
            <a href="#contact" className="hover:text-[#f5db8c]">
              Contact
            </a>
          </div>

          <p className="text-xs text-[#6f7482]">
            © 2027 H1 VYRENTO. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Modals */}
      <PortfolioModal
        item={selectedPortfolio}
        onClose={() => setSelectedPortfolio(null)}
        onRequestSimilar={(title) => {
          setSelectedPortfolio(null);
          openBrief(`Similar to ${title}`);
        }}
      />
      <ContactModal
        open={briefModalOpen}
        presetTopic={briefTopic}
        onClose={() => setBriefModalOpen(false)}
      />
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  HeroCameraPreset,
  HeroSceneHandle,
  mountHeroLaptopScene,
} from '../three/HeroLaptopScene';

interface HeroSectionProps {
  onStartProject: () => void;
  onExploreWork: () => void;
}

const PRESETS: { id: HeroCameraPreset; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'screen', label: 'Screen' },
  { id: 'nodes', label: 'Nodes' },
  { id: 'orbit', label: 'Orbit' },
];

export function HeroSection({ onStartProject, onExploreWork }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HeroSceneHandle | null>(null);

  const [preset, setPreset] = useState<HeroCameraPreset>('overview');
  const [lidAngle, setLidAngle] = useState(92);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    try {
      sceneRef.current = mountHeroLaptopScene(mount);
    } catch {
      setWebglError(true);
    }

    function onScroll() {
      const el = sectionRef.current;
      if (!el || !sceneRef.current) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
      sceneRef.current.setScrollProgress(progress);
    }

    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'h') {
        setDockOpen((prev) => !prev);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  function handlePreset(next: HeroCameraPreset) {
    setPreset(next);
    sceneRef.current?.setPreset(next);
  }

  function handleLidChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = Number(e.target.value);
    setLidAngle(val);
    sceneRef.current?.setLidOpenFactor(val / 100);
  }

  function handleTogglePause() {
    const next = !paused;
    setPaused(next);
    sceneRef.current?.setPaused(next);
  }

  function handleReset() {
    setPreset('overview');
    setLidAngle(92);
    sceneRef.current?.setLidOpenFactor(0.92);
    sceneRef.current?.resetCamera();
  }

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#070709]"
    >
      {/* Full-viewport 3D WebGL canvas in dedicated ref container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Styled fallback if WebGL is unavailable */}
      {webglError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_60%_45%,rgba(212,175,55,0.18),rgba(7,7,9,1)_62%)]"
        />
      )}

      {/* Measured left contrast scrim for headline legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070709]/90 via-[#070709]/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#070709] via-[#070709]/70 to-transparent"
      />

      {/* Foreground Semantic Content Overlay */}
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] max-w-[1280px] flex-col justify-between px-6 pb-32 pt-28 md:px-10 md:pt-36">
        <div className="max-w-xl">
          <p className="mb-4 font-mono text-xs tracking-[0.14em] text-[#f5db8c]/85">
            3D Web Engineering · Cloud Architecture · Digital Flagships
          </p>

          <h1
            className="gold-sweep-text is-swept font-display text-[clamp(2.5rem,5.2vw,4.35rem)] font-semibold leading-[1.04] tracking-[-0.025em]"
            style={{ textWrap: 'balance' }}
          >
            Websites built as living 3D worlds.
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#c6c8d1] md:text-base">
            H1 VYRENTO designs and engineers cinematic agency websites, real-time
            cloud node visualizations, and high-speed React platforms calibrated
            for every screen.
          </p>

          <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartProject}
              className="gold-btn cursor-pointer rounded-lg px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f5db8c] focus-visible:outline-offset-2"
            >
              Start a Project
            </button>
            <button
              type="button"
              onClick={onExploreWork}
              className="cursor-pointer rounded-lg border border-white/15 bg-[#0f1015]/80 px-5 py-3 text-sm font-medium text-[#f2f0ea] transition-colors hover:border-[#d4af37]/50 hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              Explore Selected Work
            </button>
          </div>
        </div>

        {/* Quiet Scroll Cue */}
        <div className="hidden items-center gap-2 text-xs text-[#9ca0ad] md:flex">
          <ArrowDown className="h-3.5 w-3.5 text-[#d4af37]" />
          <span>Scroll to enter the full 3D experience · Drag canvas to orbit</span>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock anchored to hero (Zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-col items-center px-4">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          aria-expanded={dockOpen}
          className="pointer-events-auto mb-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-t-lg border border-b-0 border-[#d4af37]/25 bg-[#0b0c11]/92 px-3 py-1 text-[11px] font-medium text-[#d9d6cc] transition-colors hover:text-[#f5db8c] whitespace-nowrap shrink-0"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-[#d4af37]" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-[#d4af37]" />
              Show Controls
            </>
          )}
        </button>

        <div
          className={`pointer-events-auto flex max-w-[min(920px,94vw)] flex-wrap items-center justify-center gap-3 rounded-xl border border-[#d4af37]/24 bg-[#0b0c11]/92 px-4 py-2.5 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)] transition-all duration-300 ease-out sm:flex-nowrap sm:gap-5 ${
            dockOpen
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-10 opacity-0'
          }`}
        >
          {/* Camera presets */}
          <div className="flex items-center gap-1 rounded-lg bg-[#14161e] p-1">
            {PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePreset(item.id)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  preset === item.id
                    ? 'bg-[#d4af37] text-[#070709]'
                    : 'text-[#b5b8c4] hover:text-[#f2f0ea]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />

          {/* Lid angle slider */}
          <label className="flex items-center gap-2.5 text-xs text-[#b5b8c4] whitespace-nowrap shrink-0">
            <span>Lid Angle</span>
            <input
              type="range"
              min={20}
              max={100}
              value={lidAngle}
              onChange={handleLidChange}
              aria-label="Adjust 3D laptop lid angle"
              className="h1v-gold-slider w-24 sm:w-28"
            />
            <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[#f5db8c]">
              {lidAngle}%
            </span>
          </label>

          <div className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />

          {/* Motion toggle & reset */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePause}
              aria-label={paused ? 'Resume 3D animation' : 'Pause 3D animation'}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/12 bg-[#14161e] px-2.5 text-xs text-[#e6edf7] transition-colors hover:border-[#d4af37]/45 hover:text-[#f5db8c] whitespace-nowrap shrink-0"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{paused ? 'Play' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset camera view"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/12 bg-[#14161e] text-[#e6edf7] transition-colors hover:border-[#d4af37]/45 hover:text-[#f5db8c] shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

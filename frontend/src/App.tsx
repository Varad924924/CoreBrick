import { useEffect, useRef, useState } from "react";

type AssemblyStage = {
  step: string;
  title: string;
  subtitle: string;
  specs: string[];
  range: [number, number];
};

const ASSEMBLY_STAGES: AssemblyStage[] = [
  {
    step: "01 / Foundation",
    title: "Plot Marking & RCC Plinth",
    subtitle:
      "Site excavation, Vastu-aligned orientation, and reinforced concrete footing grid.",
    specs: ["Soil-tested RCC Footing", "Damp-proof Plinth Beam", "North-East Orientation"],
    range: [0, 0.22],
  },
  {
    step: "02 / Ground Level",
    title: "Living Pavilion & Structural Columns",
    subtitle:
      "Double-height living room, open kitchen-dining core, and wide veranda openings.",
    specs: ["11 ft. Clear Ceiling", "Cross-ventilated Living", "Covered Car Porch"],
    range: [0.22, 0.48],
  },
  {
    step: "03 / Upper Level",
    title: "First Floor Suites & Cantilever Deck",
    subtitle:
      "Private master bedrooms, family lounge, and shaded sit-out balcony.",
    specs: ["Cantilevered Deck", "Acoustic Partition Walls", "Daylight Louvers"],
    range: [0.48, 0.74],
  },
  {
    step: "04 / Roof & Finish",
    title: "Architectural Roof, Pergola & Courtyard",
    subtitle:
      "Weather-shielded terrace slab, timber pergola fins, and landscaped sit-out.",
    specs: ["Thermal Roof Insulation", "Rainwater Harvesting", "Turnkey Handover"],
    range: [0.74, 1.0],
  },
];

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function layerProgress(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / (end - start));
}

export function ScrollHouseAssembly3D({
  onExploreClick,
}: {
  onExploreClick?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    function updateScrollProgress() {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      if (scrollableDistance <= 0) {
        setProgress(0);
        return;
      }

      const scrolled = -rect.top;
      const nextProgress = clamp01(scrolled / scrollableDistance);
      setProgress(nextProgress);
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollProgress);
    }

    updateScrollProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Layer animation curves (0 -> 1)
  const pFoundation = layerProgress(progress, 0.02, 0.24);
  const pGroundFloor = layerProgress(progress, 0.2, 0.46);
  const pFirstFloor = layerProgress(progress, 0.44, 0.7);
  const pRoof = layerProgress(progress, 0.66, 0.92);
  const pLandscape = layerProgress(progress, 0.78, 1.0);

  // Camera orbits smoothly as the user scrolls down
  const rotateZ = -38 + progress * 52; // -38deg -> +14deg
  const rotateX = 58 - progress * 8; // 58deg -> 50deg

  const activeStageIndex = Math.min(
    ASSEMBLY_STAGES.length - 1,
    Math.floor(progress * ASSEMBLY_STAGES.length)
  );
  const activeStage = ASSEMBLY_STAGES[activeStageIndex];

  return (
    <section
      ref={containerRef}
      aria-label="Scroll-driven 3D house assembly"
      className="relative h-[340vh] bg-[#0e2224] text-white"
    >
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 flex min-h-screen items-center overflow-hidden py-16">
        {/* Ambient architectural glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-orange-600/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 md:px-8 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left Column: Synchronized Architectural Narrative */}
          <div className="z-10">
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-orange-300">
              How Your Home Takes Shape
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              From bare plot to finished residence.
            </h2>

            {/* Progress Bar & Step Pills */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span>{activeStage.step}</span>
                <span>{Math.round(progress * 100)}% Assembled</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300 transition-[width] duration-150"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
            </div>

            {/* Active Stage Card */}
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-md">
              <span className="inline-block rounded-full bg-orange-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-300">
                {activeStage.step}
              </span>
              <h3 className="mt-3 text-2xl font-semibold text-white">
                {activeStage.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {activeStage.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {activeStage.specs.map((spec) => (
                  <span
                    key={spec}
                    className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-100"
                  >
                    ✓ {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Stage Indicator Dots */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {ASSEMBLY_STAGES.map((stage, idx) => (
                  <span
                    key={stage.step}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === activeStageIndex
                        ? "w-8 bg-orange-400"
                        : idx < activeStageIndex
                          ? "w-3 bg-emerald-400/70"
                          : "w-3 bg-white/20"
                    }`}
                  />
                ))}
              </div>

              {onExploreClick && (
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="rounded-full bg-orange-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-orange-500"
                >
                  Explore Approved Plans ↗
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Interactive 3D Isometric Villa Assembly */}
          <div className="mhd-assembly-stage relative flex min-h-[380px] items-center justify-center sm:min-h-[460px]">
            <div
              className="mhd-assembly-world"
              style={{
                transform: `rotateX(${rotateX.toFixed(1)}deg) rotateZ(${rotateZ.toFixed(1)}deg)`,
              }}
            >
              {/* LAYER 0: Plot Boundary & Blueprint Grid */}
              <div
                className="mhd-assembly-layer mhd-blueprint-grid rounded-3xl border-2 border-dashed border-orange-400/50 bg-[#132d30]/90 shadow-2xl"
                style={{
                  transform: "translateZ(0px)",
                }}
              >
                <span className="absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-widest text-orange-300/80">
                  PLOT 40&apos; × 60&apos; · NORTH FACING
                </span>
              </div>

              {/* LAYER 1: RCC Foundation Plinth */}
              <div
                className="mhd-assembly-layer"
                style={{
                  opacity: pFoundation,
                  transform: `translateZ(${14 + (1 - pFoundation) * 140}px) scale(${0.92 + pFoundation * 0.08})`,
                }}
              >
                <div className="mhd-3d-slab">
                  {/* Main concrete plinth */}
                  <div className="absolute inset-8 rounded-2xl border-2 border-slate-300/70 bg-gradient-to-br from-slate-200 to-slate-400 shadow-[0_20px_35px_rgba(0,0,0,0.45)]">
                    {/* Foundation grid lines */}
                    <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-2 p-3 opacity-45">
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="rounded border border-slate-600/50 bg-slate-300/40"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* LAYER 2: Ground Floor Structure, Walls & Veranda */}
              <div
                className="mhd-assembly-layer"
                style={{
                  opacity: pGroundFloor,
                  transform: `translateZ(${52 + (1 - pGroundFloor) * 190}px)`,
                }}
              >
                <div className="relative h-full w-full">
                  {/* Ground floor living volume */}
                  <div className="absolute inset-10 rounded-2xl border-2 border-amber-100 bg-gradient-to-br from-[#f8f5ef] via-[#ebe4d8] to-[#d6cbb9] p-4 text-slate-900 shadow-[0_25px_40px_rgba(0,0,0,0.45)]">
                    <div className="grid h-full grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-slate-300 bg-white/85 p-2.5">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-orange-700">
                          Living Hall
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          18&apos; × 14&apos;
                        </span>
                      </div>
                      <div className="rounded-xl border border-slate-300 bg-white/85 p-2.5">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-emerald-800">
                          Kitchen &amp; Dining
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          14&apos; × 12&apos;
                        </span>
                      </div>
                      <div className="col-span-2 flex items-center justify-between rounded-xl border border-amber-300/70 bg-amber-50/90 px-3 py-2">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-700">
                          Entrance Veranda &amp; Porch
                        </span>
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* LAYER 3: First Floor Bedrooms & Cantilever Balcony */}
              <div
                className="mhd-assembly-layer"
                style={{
                  opacity: pFirstFloor,
                  transform: `translateZ(${98 + (1 - pFirstFloor) * 230}px)`,
                }}
              >
                <div className="relative h-full w-full">
                  {/* Cantilever upper volume */}
                  <div className="absolute inset-x-12 bottom-14 top-9 rounded-2xl border-2 border-white bg-gradient-to-br from-white via-slate-100 to-slate-200 p-4 text-slate-900 shadow-[0_28px_45px_rgba(0,0,0,0.5)]">
                    <div className="grid h-full grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-800">
                          Master Suite
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          Walk-in + Deck
                        </span>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                        <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-800">
                          Bedroom 02
                        </span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          Attached Bath
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Glass Balcony Rail */}
                  <div className="absolute inset-x-14 bottom-9 h-7 rounded-b-xl border-2 border-sky-200/80 bg-sky-300/25 backdrop-blur-xs">
                    <span className="flex h-full items-center justify-center text-[9px] font-bold uppercase tracking-widest text-sky-100">
                      Cantilever Sit-Out Deck
                    </span>
                  </div>
                </div>
              </div>

              {/* LAYER 4: Sloped Architectural Roof & Timber Pergola */}
              <div
                className="mhd-assembly-layer"
                style={{
                  opacity: pRoof,
                  transform: `translateZ(${146 + (1 - pRoof) * 260}px)`,
                }}
              >
                <div className="relative h-full w-full">
                  {/* Main insulated roof overhang */}
                  <div className="absolute inset-x-10 bottom-12 top-7 rounded-2xl border-2 border-orange-300/80 bg-gradient-to-br from-[#234b4d] via-[#183739] to-[#102527] p-4 shadow-[0_32px_50px_rgba(0,0,0,0.55)]">
                    {/* Solar & Skylight Strip */}
                    <div className="grid h-16 grid-cols-4 gap-1.5 rounded-lg border border-sky-300/30 bg-sky-950/60 p-1.5">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="rounded bg-gradient-to-tr from-sky-700/70 to-cyan-300/40"
                        />
                      ))}
                    </div>

                    {/* Pergola Fins over Terrace */}
                    <div className="mt-4 grid grid-cols-6 gap-2">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-14 rounded-sm bg-gradient-to-b from-amber-500 to-orange-700 shadow"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* LAYER 5: Landscape & Courtyard Trees */}
              <div
                className="mhd-assembly-layer"
                style={{
                  opacity: pLandscape,
                  transform: `translateZ(${18 + (1 - pLandscape) * 60}px) scale(${0.85 + pLandscape * 0.15})`,
                }}
              >
                {/* Courtyard planters */}
                <div className="absolute bottom-3 right-3 h-10 w-10 rounded-full border-2 border-emerald-200 bg-gradient-to-tr from-emerald-700 to-emerald-400 shadow-lg" />
                <div className="absolute left-3 top-3 h-9 w-9 rounded-full border-2 border-emerald-200 bg-gradient-to-tr from-emerald-700 to-lime-400 shadow-lg" />
                <div className="absolute bottom-3 left-4 h-7 w-7 rounded-full border border-emerald-200 bg-emerald-500 shadow-md" />
              </div>
            </div>

            <p className="pointer-events-none absolute bottom-2 right-3 text-[11px] text-slate-400">
              Keep scrolling to assemble all 4 levels ↓
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import MagazineScene from "../components/MagazineScene";
import NoiseOverlay from "../components/NoiseOverlay";
import MusicPlayerPill from "../components/MusicPlayerPill";

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return mounted;
}

export default function LandingPage() {
  const mounted = useMounted();
  const contentRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateScrollEffects = () => {
      const vh = window.innerHeight || 1;
      const progress = Math.min(Math.max(window.scrollY / vh, 0), 1);

      if (contentRef.current) {
        const scale = 1 - progress * 0.06;
        const translateY = progress * 36;
        const opacity = 1 - progress * 0.65;
        contentRef.current.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
        contentRef.current.style.opacity = `${opacity}`;
      }

      if (playerRef.current) {
        playerRef.current.style.opacity = `${Math.max(0, 1 - progress * 1.4)}`;
        playerRef.current.style.transform = `translate3d(0, ${progress * 18}px, 0)`;
      }

      if (scrimRef.current) {
        scrimRef.current.style.opacity = `${progress * 0.45}`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollEffects);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateScrollEffects();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="relative h-full min-h-full w-full flex flex-col justify-center text-white font-sans overflow-hidden select-none"
      style={{
        background: `
          radial-gradient(circle at 78% 38%, #ff1a6c 0%, rgba(255,26,108,0) 55%),
          radial-gradient(circle at 18% 75%, #820025 0%, rgba(130,0,37,0) 65%),
          linear-gradient(135deg, #d30048 0%, #a80036 50%, #68001d 100%)
        `,
      }}
    >
      {/* ── 3D THREE.JS SCENE ── */}
      <MagazineScene />

      {/* ── NOISE / FILM GRAIN TEXTURE ── */}
      <NoiseOverlay />

      {/* ── DEPTH SCRIM AS SECOND PAGE RISES OVER HERO ── */}
      <div
        ref={scrimRef}
        className="absolute inset-0 bg-black pointer-events-none z-[5] opacity-0"
        aria-hidden="true"
      />

      {/* ── HERO MAIN: LEFT ALIGNED MAGAZINE EDITORIAL ── */}
      <main className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 pt-36 pb-16 sm:pt-32 sm:pb-24 lg:py-28 relative z-10 pointer-events-auto">
        <div
          ref={contentRef}
          className="w-full max-w-4xl flex flex-col items-start gap-4 sm:gap-6 text-left will-change-transform"
        >
          {/* Giant Wordmark: FRONT-END DEVELOPER */}
          <h1
            className="font-syne font-[800] leading-[0.9] sm:leading-[0.88] tracking-[-0.03em] text-white text-left select-none text-[clamp(1.85rem,8.2vw,3.4rem)] sm:text-[clamp(3.2rem,7.2vw,7.2rem)] drop-shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(25px)",
              transition: "opacity 0.8s cubic-bezier(0.22,1,0.36,1) 300ms, transform 0.8s cubic-bezier(0.22,1,0.36,1) 300ms",
            }}
          >
            <span className="block">FRONT-END</span>
            <span className="block text-white">
              DEVELOPER<span className="text-[#ff98be]">.</span>
            </span>
          </h1>

          {/* Editorial Manifesto / Subtitle */}
          <div
            className="flex flex-col gap-3 sm:gap-4 max-w-sm sm:max-w-lg text-left"
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(20px)",
              transition: "opacity 0.7s cubic-bezier(0.22,1,0.36,1) 450ms, transform 0.7s cubic-bezier(0.22,1,0.36,1) 450ms",
            }}
          >
            <p className="text-white/90 text-xs sm:text-base md:text-lg font-normal leading-relaxed">
              Designing and engineering{" "}
              <span className="relative inline-block font-semibold text-white">
                clean, interactive web experiences
                <span className="absolute left-0 -bottom-0.5 w-full h-[2px] bg-white rounded-full opacity-90"></span>
              </span>{" "}
              with modern 3D motion, precise typography, and intuitive interfaces.
            </p>
          </div>
        </div>
      </main>

      {/* ── UPPER-RIGHT SPOTIFY-STYLE TRANSPARENT MUSIC WIDGET ── */}
      <div
        ref={playerRef}
        className="absolute top-[5.5rem] sm:top-[6.25rem] right-5 sm:right-8 z-30 pointer-events-auto will-change-transform"
      >
        <div
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "translateY(0)" : "translateY(-12px)",
            transition:
              "opacity 0.7s cubic-bezier(0.22,1,0.36,1) 600ms, transform 0.7s cubic-bezier(0.22,1,0.36,1) 600ms",
          }}
        >
          <MusicPlayerPill />
        </div>
      </div>
    </div>
  );
}

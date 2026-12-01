import { useState, useRef } from "react";

interface ProfileFlipCardProps {
  photo: string;
  alt?: string;
}

export default function ProfileFlipCard({
  photo,
  alt = "Joshua Halili",
}: ProfileFlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 16;
    const rotateX = (0.5 - y) * 16;

    setTilt({
      rotateX,
      rotateY,
      glareX: x * 100,
      glareY: y * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  const handleToggleFlip = () => {
    setFlipped((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggleFlip();
    }
  };

  const baseRotateY = flipped ? 180 : 0;
  const effectiveRotateY = baseRotateY + (flipped ? -tilt.rotateY : tilt.rotateY);
  const effectiveRotateX = tilt.rotateX;

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={flipped ? "Show profile photo" : "Flip card to view business card"}
      onClick={handleToggleFlip}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className="w-64 sm:w-72 md:w-80 max-w-full aspect-[3/4] cursor-pointer select-none outline-none group active:scale-[0.98] transition-transform duration-150"
      style={{ perspective: "1200px", touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
    >
      {/* 3D Rotating Inner Container */}
      <div
        className="relative w-full h-full rounded-xl"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${effectiveRotateY}deg) rotateX(${effectiveRotateX}deg) scale(${tilt.active ? 1.02 : 1})`,
          transition: tilt.active
            ? "transform 0.14s ease-out"
            : "transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* ═══════════════════ FRONT FACE: PHOTO ═══════════════════ */}
        <div
          className="absolute inset-0 w-full h-full rounded-xl overflow-hidden bg-[#242424] border border-[#d4af37]/30 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
        >
          <img
            src={photo}
            alt={alt}
            className="w-full h-full object-cover object-top"
            draggable={false}
          />

          {/* Dynamic metallic specular glare */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.28 : 0,
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(249,226,156,0.55) 0%, rgba(255,255,255,0) 60%)`,
            }}
          />
        </div>

        {/* ═══════════════════ BACK FACE: LUXURY GOLD & BLACK CARD ═══════════════════ */}
        <div
          className="absolute inset-0 w-full h-full rounded-xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.8)] border border-[#d4af37]/50 flex flex-col justify-between p-5 sm:p-5.5 md:p-6"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: `
              radial-gradient(circle at 82% 16%, rgba(212,175,55,0.18) 0%, rgba(212,175,55,0) 52%),
              radial-gradient(circle at 18% 88%, rgba(170,124,17,0.14) 0%, rgba(170,124,17,0) 55%),
              linear-gradient(145deg, #151310 0%, #0a0a0b 52%, #13110d 100%)
            `,
          }}
        >
          {/* Fine metallic noise / brushed texture */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Dynamic brushed-gold glare */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.35 : 0.1,
              background: `radial-gradient(circle at ${100 - tilt.glareX}% ${tilt.glareY}%, rgba(249,226,156,0.4) 0%, rgba(212,175,55,0) 58%)`,
            }}
          />

          {/* Inner gold hairline frame */}
          <div className="absolute inset-2.5 md:inset-3.5 rounded-lg border border-[#d4af37]/25 pointer-events-none" />

          {/* Corner filigree ticks */}
          <span className="absolute top-2.5 left-2.5 md:top-3.5 md:left-3.5 w-2.5 h-2.5 border-t border-l border-[#f3d98b]/70 rounded-tl pointer-events-none" />
          <span className="absolute top-2.5 right-2.5 md:top-3.5 md:right-3.5 w-2.5 h-2.5 border-t border-r border-[#f3d98b]/70 rounded-tr pointer-events-none" />
          <span className="absolute bottom-2.5 left-2.5 md:bottom-3.5 md:left-3.5 w-2.5 h-2.5 border-b border-l border-[#f3d98b]/70 rounded-bl pointer-events-none" />
          <span className="absolute bottom-2.5 right-2.5 md:bottom-3.5 md:right-3.5 w-2.5 h-2.5 border-b border-r border-[#f3d98b]/70 rounded-br pointer-events-none" />

          {/* TOP BAR: Monogram Seal + Edition */}
          <div className="relative z-10 flex items-center justify-between pt-1 px-1">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 md:w-9 md:h-9 rounded-md border border-[#d4af37]/60 flex items-center justify-center shadow-inner"
                style={{
                  background: "linear-gradient(135deg, rgba(212,175,55,0.22) 0%, rgba(20,18,14,0.9) 100%)",
                }}
              >
                <span
                  className="font-syne font-[800] text-[11px] md:text-xs tracking-tighter bg-clip-text text-transparent"
                  style={{
                    backgroundImage: "linear-gradient(135deg, #fbe8a6 0%, #d4af37 55%, #b38219 100%)",
                  }}
                >
                  JH
                </span>
              </div>
              {/* Gold micro chip accent */}
              <div className="grid grid-cols-2 gap-[2px] w-4.5 h-3.5 md:w-5 md:h-4 p-0.5 rounded-[3px] border border-[#d4af37]/45 bg-[#d4af37]/10">
                <span className="border-r border-b border-[#d4af37]/40" />
                <span className="border-b border-[#d4af37]/40" />
                <span className="border-r border-[#d4af37]/40" />
                <span />
              </div>
            </div>

            <span className="text-[8px] md:text-[9px] font-mono tracking-[0.2em] md:tracking-[0.22em] text-[#d4af37]/75 uppercase">
              EDITION // 2026
            </span>
          </div>

          {/* CENTER: Name & Title in Gold Foil */}
          <div className="relative z-10 flex flex-col gap-1.5 md:gap-2 px-1 my-auto">
            <div className="w-9 md:w-10 h-[1.5px] bg-gradient-to-r from-[#fbe8a6] via-[#d4af37] to-transparent" />

            <h2
              className="font-syne font-[800] text-[22px] sm:text-2xl md:text-[26px] leading-[1.02] tracking-[-0.02em] uppercase bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(212,175,55,0.18)]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #fff0be 0%, #e5be53 38%, #b38016 70%, #f7de8a 100%)",
              }}
            >
              Joshua
              <br />
              Halili
            </h2>

            <p className="text-[9px] md:text-[10px] font-semibold tracking-[0.16em] md:tracking-[0.18em] text-[#d4af37]/90 uppercase leading-snug">
              Front-End &amp; Full-Stack AI Engineer
            </p>
          </div>

          {/* BOTTOM: Contact Details */}
          <div className="relative z-10 flex flex-col gap-2 px-1 pb-1">
            <div className="w-full h-px bg-gradient-to-r from-[#d4af37]/40 via-[#d4af37]/15 to-transparent" />

            <div className="flex flex-col gap-1 text-[9px] md:text-[10px] text-[#e7dcc0]/80 tracking-wide">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#d4af37]/70 uppercase font-mono text-[8px] tracking-widest">
                  Role
                </span>
                <span className="truncate font-medium text-[#f5ebd0]">
                  Web Dev Lead · GDG HAU
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#d4af37]/70 uppercase font-mono text-[8px] tracking-widest">
                  Email
                </span>
                <span className="truncate font-medium text-[#f5ebd0]">
                  joshuahalili526@gmail.com
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#d4af37]/70 uppercase font-mono text-[8px] tracking-widest">
                  GitHub
                </span>
                <span className="truncate font-medium text-[#f5ebd0]">
                  github.com/joshdev09
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#d4af37]/70 uppercase font-mono text-[8px] tracking-widest">
                  Base
                </span>
                <span className="truncate font-medium text-[#f5ebd0]">
                  Pampanga, PH
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[8px] font-mono tracking-[0.2em] text-[#d4af37]/55 uppercase">
                JHALILI.DEV
              </span>
              <span className="w-10 h-[1px] bg-gradient-to-l from-[#d4af37]/60 to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

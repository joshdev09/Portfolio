import { useEffect, useState } from "react";

const PLAYLIST_ID = "37i9dQZF1DX4t95PAs1EpY";
const SPOTIFY_PLAYLIST_URL = `https://open.spotify.com/playlist/${PLAYLIST_ID}`;
const SPOTIFY_EMBED_SRC = `https://open.spotify.com/embed/playlist/${PLAYLIST_ID}?utm_source=generator&si=91654dce1a8d460a&theme=0`;

function SpotifyIcon({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
    </svg>
  );
}

export default function MusicPlayerPill() {
  const [spotifyOpen, setSpotifyOpen] = useState(false);
  const [hasLoadedSpotify, setHasLoadedSpotify] = useState(false);
  const [playlistTitle, setPlaylistTitle] = useState("lofi garden");
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(SPOTIFY_PLAYLIST_URL)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.title === "string" && data.title.trim()) {
          setPlaylistTitle(data.title.trim());
        }
        if (typeof data.thumbnail_url === "string" && data.thumbnail_url.trim()) {
          setCoverUrl(data.thumbnail_url.trim());
        }
      })
      .catch(() => {
        // Keep clean defaults if offline or blocked
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleSpotify = () => {
    setSpotifyOpen((prev) => {
      const next = !prev;
      if (next) setHasLoadedSpotify(true);
      return next;
    });
  };

  return (
    <div className="flex flex-col items-end gap-2.5">
      {/* ── TRANSPARENT FLOATING SPOTIFY PILL ── */}
      <button
        type="button"
        onClick={handleToggleSpotify}
        aria-expanded={spotifyOpen}
        aria-label={spotifyOpen ? "Minimize Spotify playlist" : "Open Spotify playlist"}
        className="group flex items-center gap-3 px-3 py-2 rounded-2xl bg-white/[0.11] hover:bg-white/[0.16] backdrop-blur-xl border border-white/20 shadow-[0_12px_36px_rgba(0,0,0,0.32)] transition-all duration-300 w-[238px] sm:w-[270px] max-w-[calc(100vw-2rem)] text-left cursor-pointer"
        style={{ WebkitBackdropFilter: "blur(20px)" }}
      >
        {/* Left: Playlist Artwork / Spotify Tile */}
        <div
          className="relative w-10 h-10 rounded-xl shrink-0 overflow-hidden border border-white/25 shadow-inner flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #ff1a6c 0%, #68001d 58%, #14070c 100%)",
          }}
        >
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={playlistTitle}
              className="w-full h-full object-cover"
            />
          ) : (
            <SpotifyIcon size={18} className="text-white" />
          )}
        </div>

        {/* Middle: Playlist Details */}
        <div className="flex-1 min-w-0 flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <SpotifyIcon size={10} className="text-[#ff98be] shrink-0" />
            <span className="text-[8.5px] font-mono tracking-[0.14em] uppercase text-white/70 truncate">
              Spotify Playlist
            </span>
          </div>

          <div className="text-[12px] sm:text-[13px] font-bold tracking-tight text-white truncate leading-tight">
            {playlistTitle}
          </div>
          <div className="text-[10px] text-white/70 truncate leading-tight">
            {spotifyOpen ? "Minimize player" : "Expand player"}
          </div>
        </div>

        {/* Right: Honest Expand Down / Minimize Up Chevron Button */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 border ${
            spotifyOpen
              ? "bg-white/20 text-white border-white/30"
              : "bg-white/12 group-hover:bg-white/22 text-white border-white/25 group-hover:scale-105"
          }`}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="transition-transform duration-300"
            style={{ transform: spotifyOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </button>

      {/* ── EXPANDABLE SPOTIFY PLAYLIST DRAWER (OPENS DOWNWARD) ── */}
      {hasLoadedSpotify && (
        <div
          className={`w-[calc(100vw-2.5rem)] sm:w-[340px] rounded-2xl bg-[#14070c]/75 backdrop-blur-xl border shadow-[0_18px_48px_rgba(0,0,0,0.45)] transition-all duration-300 ease-out origin-top-right overflow-hidden ${
            spotifyOpen
              ? "max-h-[240px] opacity-100 translate-y-0 scale-100 p-2.5 border-white/20 pointer-events-auto"
              : "max-h-0 opacity-0 -translate-y-2 scale-95 p-0 border-transparent pointer-events-none"
          }`}
          style={{ WebkitBackdropFilter: "blur(22px)" }}
          aria-hidden={!spotifyOpen}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-1.5 pb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <SpotifyIcon size={13} className="text-[#ff98be] shrink-0" />
              <span className="text-[10px] font-mono tracking-[0.14em] uppercase text-white/80 truncate">
                {playlistTitle}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={SPOTIFY_PLAYLIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] text-[#ff98be] hover:text-white transition-colors font-medium"
              >
                <span>Open</span>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17L17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>

              <button
                type="button"
                onClick={() => setSpotifyOpen(false)}
                aria-label="Minimize Spotify playlist"
                className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <iframe
            data-testid="embed-iframe"
            title={`${playlistTitle} on Spotify`}
            style={{ borderRadius: "12px", display: "block", border: 0 }}
            src={SPOTIFY_EMBED_SRC}
            width="100%"
            height="152"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      )}
    </div>
  );
}

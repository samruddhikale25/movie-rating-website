/**
 * CineVault — script.js  (v3 — full portfolio edition)
 * ─────────────────────────────────────────────────────────────────────
 * Sections
 *  1. DATA & CONSTANTS
 *  2. Helpers
 *  3. StarIcon          — single interactive star glyph
 *  4. StarRating        — 1-5 interactive row
 *  5. StaticStars       — read-only display
 *  6. Toast             — notification queue
 *  7. MovieCard         — grid card with real poster image
 *  8. TrailerModal      — fullscreen trailer lightbox
 *  9. MovieModal        — full detail view
 * 10. HeroSection       — featured film banner
 * 11. App               — root; state + filter + sort
 * ─────────────────────────────────────────────────────────────────────
 */

const { useState, useEffect, useCallback, useRef } = React;

/* ═══════════════════════════════════════════════════════════════════════════
   1. DATA & CONSTANTS
   ═══════════════════════════════════════════════════════════════════════════ */

const MOVIES = [
  {
    id: 1,
    title: "Oppenheimer",
    year: 2023,
    genre: "Drama",
    runtime: "3h 0m",
    rating: 4.8,
    director: "Christopher Nolan",
    /* TMDB poster — 2:3 aspect ratio, 500 px wide */
    poster:   "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    posterFallback: "https://picsum.photos/seed/oppenheimer/500/750",
    /* TMDB backdrop — widescreen, used for hero & modal */
    backdrop: "https://image.tmdb.org/t/p/w1280/rLb2cwF3Pazuxaj0sRXQ037tGI1.jpg",
    description: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II. A sweeping historical epic that explores the moral complexities of scientific achievement and the birth of the nuclear age.",
    cast: [
      { name: "Cillian Murphy",    role: "J. Robert Oppenheimer", initial: "C" },
      { name: "Emily Blunt",       role: "Kitty Oppenheimer",     initial: "E" },
      { name: "Matt Damon",        role: "Gen. Groves",           initial: "M" },
      { name: "Robert Downey Jr.", role: "Lewis Strauss",         initial: "R" },
      { name: "Florence Pugh",     role: "Jean Tatlock",          initial: "F" },
    ],
    trailerKey: "uYPbbksJxIg",
    featured: true,
  },
  {
    id: 2,
    title: "Dune: Part Two",
    year: 2024,
    genre: "Sci-Fi",
    runtime: "2h 46m",
    rating: 4.6,
    director: "Denis Villeneuve",
    poster:   "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    posterFallback: "https://picsum.photos/seed/dune2/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future.",
    cast: [
      { name: "Timothée Chalamet", role: "Paul Atreides",  initial: "T" },
      { name: "Zendaya",           role: "Chani",          initial: "Z" },
      { name: "Rebecca Ferguson",  role: "Lady Jessica",   initial: "R" },
      { name: "Josh Brolin",       role: "Gurney Halleck", initial: "J" },
      { name: "Austin Butler",     role: "Feyd-Rautha",    initial: "A" },
    ],
    trailerKey: "Way9Dexny3w",
    featured: false,
  },
  {
    id: 3,
    title: "Poor Things",
    year: 2023,
    genre: "Fantasy",
    runtime: "2h 21m",
    rating: 4.3,
    director: "Yorgos Lanthimos",
    poster:   "https://image.tmdb.org/t/p/w500/kCGlIMHnOm8JPXIRke72cTt7hUL.jpg",
    posterFallback: "https://picsum.photos/seed/poorthings/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/nTPFkLUARmo1bYHfkfdNpRKgEOs.jpg",
    description: "The incredible tale about the fantastical evolution of Bella Baxter, a young woman brought back to life by the brilliant and unorthodox scientist Dr. Godwin Baxter. Under his protection, she longs to explore the world.",
    cast: [
      { name: "Emma Stone",   role: "Bella Baxter",      initial: "E" },
      { name: "Mark Ruffalo", role: "Duncan Wedderburn", initial: "M" },
      { name: "Willem Dafoe", role: "Dr. Godwin Baxter", initial: "W" },
      { name: "Ramy Youssef", role: "Max McCandles",     initial: "R" },
    ],
    trailerKey: "RlbR5N6veqw",
    featured: false,
  },
  {
    id: 4,
    title: "The Holdovers",
    year: 2023,
    genre: "Drama",
    runtime: "2h 13m",
    rating: 4.5,
    director: "Alexander Payne",
    poster:   "https://image.tmdb.org/t/p/w500/VHmqSMOd7bROQzCnsBmatHP8Uf.jpg",
    posterFallback: "https://picsum.photos/seed/holdovers/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/vdCfnfnLjf5NMHpoDMYBe2dRpFM.jpg",
    description: "A curmudgeonly instructor at a New England prep school is forced to remain on campus during Christmas break to babysit the students with nowhere to go. He soon forms an unlikely bond with a grieving cook and one of the students.",
    cast: [
      { name: "Paul Giamatti",        role: "Paul Hunham", initial: "P" },
      { name: "Dominic Sessa",        role: "Angus Tully", initial: "D" },
      { name: "Da'Vine Joy Randolph", role: "Mary Lamb",   initial: "D" },
      { name: "Carrie Preston",       role: "Lydia Crane", initial: "C" },
    ],
    trailerKey: "AhKEpSmqEV8",
    featured: false,
  },
  {
    id: 5,
    title: "Barbie",
    year: 2023,
    genre: "Comedy",
    runtime: "1h 54m",
    rating: 4.1,
    director: "Greta Gerwig",
    poster:   "https://image.tmdb.org/t/p/w500/iuFNMS8vlHmFMB6YKFQqP2Bwkkv.jpg",
    posterFallback: "https://picsum.photos/seed/barbie2023/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/nHf61UzkfFno5X1ofIjWpbVPdfX.jpg",
    description: "Barbie suffers a crisis that leads her to question her world and herself. She sets off on a journey of self-discovery alongside Ken to the real world and back again in this vibrant, colourful adventure.",
    cast: [
      { name: "Margot Robbie",   role: "Barbie",           initial: "M" },
      { name: "Ryan Gosling",    role: "Ken",              initial: "R" },
      { name: "America Ferrera", role: "Gloria",           initial: "A" },
      { name: "Kate McKinnon",   role: "Weird Barbie",     initial: "K" },
      { name: "Issa Rae",        role: "President Barbie", initial: "I" },
    ],
    trailerKey: "pBk4NYhWNMM",
    featured: false,
  },
  {
    id: 6,
    title: "Killers of the Flower Moon",
    year: 2023,
    genre: "Crime",
    runtime: "3h 26m",
    rating: 4.4,
    director: "Martin Scorsese",
    poster:   "https://image.tmdb.org/t/p/w500/dB6gsQKCq4GXlAmEWFPiJFUzLsT.jpg",
    posterFallback: "https://picsum.photos/seed/flowermoon/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/1X7vow16X7CnCoexXh4H4F2yDJv.jpg",
    description: "When oil is discovered in 1920s Oklahoma under Osage Nation land, the Osage people are murdered one by one — until the FBI steps in to unravel the mystery of the crimes.",
    cast: [
      { name: "Leonardo DiCaprio", role: "Ernest Burkhart", initial: "L" },
      { name: "Robert De Niro",    role: "William Hale",    initial: "R" },
      { name: "Lily Gladstone",    role: "Mollie Burkhart", initial: "L" },
      { name: "Jesse Plemons",     role: "Tom White",       initial: "J" },
    ],
    trailerKey: "EP34Yoxs3FQ",
    featured: false,
  },
  {
    id: 7,
    title: "Past Lives",
    year: 2023,
    genre: "Romance",
    runtime: "1h 46m",
    rating: 4.7,
    director: "Celine Song",
    poster:   "https://image.tmdb.org/t/p/w500/k3waqVXABpFBVRfgKjaKRD5bSYO.jpg",
    posterFallback: "https://picsum.photos/seed/pastlives/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/wbRJ5UhsHDL1kzY4gY2RiPjWmVA.jpg",
    description: "Two childhood friends are separated when one emigrates from South Korea. Decades later they find each other again, only to realize they cannot outrun the choices they have made.",
    cast: [
      { name: "Greta Lee",   role: "Nora Moon", initial: "G" },
      { name: "Teo Yoo",     role: "Hae Sung",  initial: "T" },
      { name: "John Magaro", role: "Arthur",    initial: "J" },
    ],
    trailerKey: "kA7-0j0-I98",
    featured: false,
  },
  {
    id: 8,
    title: "Alien: Romulus",
    year: 2024,
    genre: "Sci-Fi",
    runtime: "1h 59m",
    rating: 4.0,
    director: "Fede Álvarez",
    poster:   "https://image.tmdb.org/t/p/w500/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg",
    posterFallback: "https://picsum.photos/seed/alienromulus/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/9SSEUrSqhljBMzRe4aBTh17rUaC.jpg",
    description: "A group of young space colonizers find themselves face to face with the most terrifying life form in the universe while scavenging the deep ends of a derelict space station.",
    cast: [
      { name: "Cailee Spaeny",  role: "Rain Carradine", initial: "C" },
      { name: "David Jonsson",  role: "Andy",           initial: "D" },
      { name: "Archie Renaux",  role: "Tyler",          initial: "A" },
      { name: "Isabela Merced", role: "Kay",            initial: "I" },
    ],
    trailerKey: "x2FtsFdQiXo",
    featured: false,
  },
  {
    id: 9,
    title: "Challengers",
    year: 2024,
    genre: "Drama",
    runtime: "2h 11m",
    rating: 4.2,
    director: "Luca Guadagnino",
    poster:   "https://image.tmdb.org/t/p/w500/H6vke7armqDDpW6QWBYI8AXfVZ.jpg",
    posterFallback: "https://picsum.photos/seed/challengers/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/lgkgFrjxdBmFe1NbxAO7q1uMVMm.jpg",
    description: "Tashi, a tennis prodigy turned coach, has transformed her husband into a champion. When he's forced to play a former best friend and Tashi's ex, the competition forces open a question about who is the best player.",
    cast: [
      { name: "Zendaya",       role: "Tashi Duncan",  initial: "Z" },
      { name: "Josh O'Connor", role: "Patrick Zweig", initial: "J" },
      { name: "Mike Faist",    role: "Art Donaldson", initial: "M" },
    ],
    trailerKey: "e_Z_Wr6n3m4",
    featured: false,
  },
  {
    id: 10,
    title: "Saltburn",
    year: 2023,
    genre: "Thriller",
    runtime: "2h 7m",
    rating: 4.0,
    director: "Emerald Fennell",
    poster:   "https://image.tmdb.org/t/p/w500/qjhahNLSZ705B5JP92YMEYPocPz.jpg",
    posterFallback: "https://picsum.photos/seed/saltburn/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/nWpXHXRoOiQW6ASNF4JdXjJDOuM.jpg",
    description: "A young student at Oxford finds himself drawn into the world of the charming and aristocratic Felix Catton, who invites him to Saltburn, his eccentric family's sprawling estate, for a summer he will never forget.",
    cast: [
      { name: "Barry Keoghan",    role: "Oliver Quick", initial: "B" },
      { name: "Jacob Elordi",     role: "Felix Catton", initial: "J" },
      { name: "Rosamund Pike",    role: "Elspeth",      initial: "R" },
      { name: "Richard E. Grant", role: "Sir James",    initial: "R" },
    ],
    trailerKey: "VlCmCkFrbbo",
    featured: false,
  },
  {
    id: 11,
    title: "The Zone of Interest",
    year: 2023,
    genre: "Drama",
    runtime: "1h 45m",
    rating: 4.5,
    director: "Jonathan Glazer",
    poster:   "https://image.tmdb.org/t/p/w500/hUu9zyZmDd60Dp8R4R4QpvVBVBw.jpg",
    posterFallback: "https://picsum.photos/seed/zoneinterest/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/wVAaL6FJDQWQkBNqKNyHklRfLJP.jpg",
    description: "A Nazi commandant and his wife build an idyllic family life next to Auschwitz in this haunting portrait of banality and evil that won the Jury Prize at Cannes and two Academy Awards.",
    cast: [
      { name: "Christian Friedel", role: "Rudolf Höss", initial: "C" },
      { name: "Sandra Hüller",     role: "Hedwig Höss", initial: "S" },
      { name: "Johann Karthaus",   role: "Claus",       initial: "J" },
    ],
    trailerKey: "nqMfXnGgVm0",
    featured: false,
  },
  {
    id: 12,
    title: "Inside Out 2",
    year: 2024,
    genre: "Animation",
    runtime: "1h 40m",
    rating: 4.3,
    director: "Kelsey Mann",
    poster:   "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    posterFallback: "https://picsum.photos/seed/insideout2/500/750",
    backdrop: "https://image.tmdb.org/t/p/w1280/xg27NrXi7VXCGUr7MG75UqLl6Vg.jpg",
    description: "Teenager Riley's mind headquarters is suddenly turned upside down when Joy, Sadness, Anger, Fear and Disgust are joined by a new and unruly emotion — Anxiety.",
    cast: [
      { name: "Amy Poehler",        role: "Joy (voice)",     initial: "A" },
      { name: "Maya Hawke",         role: "Anxiety (voice)", initial: "M" },
      { name: "Kensington Tallman", role: "Riley (voice)",   initial: "K" },
      { name: "Phyllis Smith",      role: "Sadness (voice)", initial: "P" },
    ],
    trailerKey: "LEjhY15eCx0",
    featured: false,
  },
];

const GENRES = ["All","Drama","Sci-Fi","Fantasy","Comedy","Crime","Romance","Thriller","Animation"];
const YEARS  = ["All Years","2024","2023"];

const RATING_LABELS = {
  1: "Poor 😕",
  2: "Fair 🙂",
  3: "Good 👍",
  4: "Great 🌟",
  5: "Masterpiece! 🏆",
};

/* ═══════════════════════════════════════════════════════════════════════════
   2. HELPERS
   ═══════════════════════════════════════════════════════════════════════════ */

/**
 * Blended average: weights the base critic score × 10 against one user vote.
 * Result: user rating registers visibly without dominating the number.
 */
function blendedRating(base, user) {
  if (!user) return base.toFixed(1);
  return ((base * 10 + user) / 11).toFixed(1);
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. StarIcon — single star; filled / hovered / empty states
   ═══════════════════════════════════════════════════════════════════════════ */
function StarIcon({ filled, hovered, size = 15, onClick, onMouseEnter, onMouseLeave }) {
  const cls = ["star", filled ? "filled" : "", hovered ? "hovered" : ""]
    .filter(Boolean).join(" ");

  return (
    <span
      className={cls}
      style={{ fontSize: size }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : -1}
      onKeyDown={e => { if ((e.key === "Enter" || e.key === " ") && onClick) onClick(); }}
      aria-label={filled ? "Filled star" : "Empty star"}
    >★</span>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. StarRating — interactive 1-5 row with hover preview
   ═══════════════════════════════════════════════════════════════════════════ */
function StarRating({ value, onChange, size = 15 }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-row" aria-label={`Rating ${value} of 5`}>
      {[1,2,3,4,5].map(i => (
        <StarIcon
          key={i}
          filled={i <= (hover || value)}
          hovered={hover > 0 && i === hover}
          size={size}
          onClick={() => onChange && onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. StaticStars — read-only star display
   ═══════════════════════════════════════════════════════════════════════════ */
function StaticStars({ value, size = 12 }) {
  const filled = Math.round(value);
  return (
    <div className="star-row" aria-label={`${value} of 5 stars`}>
      {[1,2,3,4,5].map(i => (
        <span
          key={i}
          className="star"
          style={{ fontSize: size, color: i <= filled ? "var(--gold)" : "var(--text3)" }}
        >★</span>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   6. Toast — bottom-right notification queue
   ═══════════════════════════════════════════════════════════════════════════ */
function Toast({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map(t => (
        <div key={t.id} className="toast" role="status">
          <span style={{ fontSize: 16, flexShrink: 0 }}>{t.icon}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   7. MovieCard — grid tile with real poster image
   ═══════════════════════════════════════════════════════════════════════════ */
function MovieCard({ movie, userRating, onRate, onClick, delay = 0 }) {
  /*
   * IMAGE LOADING — three-tier fallback strategy
   * ─────────────────────────────────────────────
   * Tier 1 │ movie.poster         — TMDB /t/p/w500/ (500 px wide, 2:3 ratio)
   * Tier 2 │ movie.posterFallback — picsum or local path (images/filename.jpg)
   * Tier 3 │ <div.poster-placeholder> — styled card with title initial
   *
   * CSS guarantees:
   *   • aspect-ratio: 2/3        → no layout shift regardless of image status
   *   • object-fit: cover        → fills container without distortion
   *   • object-position: center top → keeps faces at top of frame
   *   • position: absolute; inset:0 → image never pushes card height
   */
  const [src,       setSrc]       = useState(movie.poster);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError,  setImgError]  = useState(false);

  const displayRating = blendedRating(movie.rating, userRating);

  /* Try fallback URL before showing placeholder */
  const handleImgError = () => {
    if (src === movie.poster && movie.posterFallback) {
      setSrc(movie.posterFallback);   // attempt Tier 2
    } else {
      setImgError(true);              // all sources failed → Tier 3
    }
  };

  /* First letter of title for placeholder avatar */
  const initial = movie.title.trim().charAt(0).toUpperCase();

  return (
    <article
      className="movie-card"
      onClick={onClick}
      style={{ animationDelay: `${delay}s` }}
      tabIndex={0}
      aria-label={`${movie.title} (${movie.year}), rated ${displayRating} out of 5`}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") onClick?.(); }}
      role="listitem"
    >
      {/* ══ POSTER AREA — aspect-ratio 2:3 enforced by CSS ══ */}
      <div className="card-poster">

        {/* Animated shimmer skeleton — fades out once image loads */}
        {!imgLoaded && !imgError && (
          <div className="card-shimmer" aria-hidden="true" />
        )}

        {/* Poster image (Tier 1 → Tier 2) */}
        {!imgError && (
          <img
            key={src}              /* remount on src swap to trigger new request */
            src={src}
            alt={`${movie.title} movie poster`}
            loading="lazy"         /* deferred loading for off-screen cards      */
            decoding="async"       /* non-blocking image decode                  */
            style={{ opacity: imgLoaded ? 1 : 0, transition: "opacity 0.45s ease" }}
            onLoad={() => setImgLoaded(true)}
            onError={handleImgError}
          />
        )}

        {/* Tier 3 placeholder — shown only when all image sources fail */}
        {imgError && (
          <div className="poster-placeholder" aria-label={`${movie.title} — no image available`}>
            <div className="poster-placeholder-initial">{initial}</div>
            <div className="poster-placeholder-title">{movie.title}</div>
            <div className="poster-placeholder-year">{movie.year}</div>
          </div>
        )}

        {/* ── Badges & overlays ── */}

        {/* Rating badge — top-right */}
        <div className="card-badge" aria-hidden="true">★ {displayRating}</div>

        {/* Genre pill — top-left */}
        <div className="card-genre-badge" aria-hidden="true">{movie.genre}</div>

        {/* Rated dot — bottom-right, only when user has scored this film */}
        {userRating > 0 && (
          <div className="card-rated-dot" title={`Your rating: ${userRating}/5`} aria-hidden="true" />
        )}

        {/* "View Details" pill hint — centred, revealed on hover */}
        <div className="card-hint" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2.5" style={{ flexShrink:0 }}>
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          View Details
        </div>

        {/* Quick-rate star row — revealed at bottom of poster on hover */}
        <div className="card-overlay">
          <div
            className="card-quick-rate"
            onClick={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
          >
            <div className="card-quick-rate-label">YOUR RATING</div>
            <StarRating value={userRating || 0} onChange={r => onRate(movie.id, r)} size={19} />
          </div>
        </div>
      </div>

      {/* ══ INFO STRIP below poster ══ */}
      <div className="card-info">
        {/* title attr shows full name via browser tooltip when text is truncated */}
        <div className="card-title" title={movie.title}>{movie.title}</div>
        <div className="card-meta">{movie.year} · {movie.runtime}</div>
        <div className="card-bottom">
          <StaticStars value={movie.rating} size={12} />
          <span className="avg-rating">{displayRating}</span>
        </div>
      </div>
    </article>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   8. TrailerModal — fullscreen lightbox
   ═══════════════════════════════════════════════════════════════════════════ */
function TrailerModal({ movie, onClose }) {
  /* Close on Escape */
  useEffect(() => {
    const fn = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  /* Lock scroll */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  const watchOnYouTube = () =>
    window.open(`https://www.youtube.com/watch?v=${movie.trailerKey}`, "_blank", "noopener,noreferrer");

  return (
    <div
      className="trailer-modal-backdrop"
      onClick={onClose}
      role="dialog" aria-modal="true"
      aria-label={`${movie.title} trailer`}
    >
      <div className="trailer-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="trailer-header">
          <div className="trailer-title">{movie.title} — Official Trailer</div>
          <button
            className="modal-close"
            style={{ position: "static", flexShrink: 0 }}
            onClick={onClose}
            aria-label="Close trailer"
          >✕</button>
        </div>

        {/* Placeholder (no iframe — avoids cross-origin issues without a key) */}
        <div className="trailer-placeholder">
          <button
            className="trailer-play-btn"
            onClick={watchOnYouTube}
            aria-label={`Watch ${movie.title} trailer on YouTube`}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
          <p>Click to watch on YouTube</p>
          <p className="trailer-sub">{movie.title} · Official Trailer</p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   9. MovieModal — full detail view
   ═══════════════════════════════════════════════════════════════════════════ */
function MovieModal({ movie, userRating, onRate, onClose, onTrailer }) {
  const [ratingHover,    setRatingHover]    = useState(0);
  const [posterError,    setPosterError]    = useState(false);
  const [backdropLoaded, setBackdropLoaded] = useState(false);
  const [backdropError,  setBackdropError]  = useState(false);
  const [inWatchlist,    setInWatchlist]    = useState(false);
  const [shareCopied,    setShareCopied]    = useState(false);

  /* Lock scroll */
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  /* Escape to close */
  useEffect(() => {
    const fn = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  const displayRating = blendedRating(movie.rating, userRating);
  const barPct        = (parseFloat(displayRating) / 5) * 100;

  /* Share handler — Web Share API with clipboard fallback */
  const handleShare = () => {
    const text = `${movie.title} (${movie.year}) — rated ${displayRating}/5 on CineVault`;
    if (navigator.share) {
      navigator.share({ title: movie.title, text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 2000);
      }).catch(() => {});
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog" aria-modal="true"
      aria-label={`${movie.title} details`}
    >
      <div className="modal" onClick={e => e.stopPropagation()}>

        {/* Close */}
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        {/* ── Hero backdrop ── */}
        <div className="modal-hero">
          {!backdropError ? (
            <img
              src={movie.backdrop}
              alt={`${movie.title} backdrop`}
              style={{ opacity: backdropLoaded ? 1 : 0, transition: "opacity 0.5s ease" }}
              onLoad={() => setBackdropLoaded(true)}
              onError={() => setBackdropError(true)}
            />
          ) : (
            <div className="modal-hero-fallback">🎬</div>
          )}
          <div className="modal-hero-overlay" aria-hidden="true" />

          {/* Title overlay */}
          <div className="modal-hero-content">
            {/* Small poster thumbnail */}
            {!posterError && (
              <img
                src={movie.poster}
                alt={`${movie.title} poster`}
                className="modal-poster"
                onError={() => setPosterError(true)}
              />
            )}
            <div className="modal-title-block">
              <div className="modal-genre-pill">{movie.genre}</div>
              <div className="modal-title">{movie.title}</div>
              <div className="modal-meta-row">
                <span className="modal-meta-item">📅 {movie.year}</span>
                <span className="modal-meta-item" aria-hidden="true" style={{color:"rgba(255,255,255,0.25)"}}>·</span>
                <span className="modal-meta-item">⏱ {movie.runtime}</span>
                <span className="modal-meta-item" aria-hidden="true" style={{color:"rgba(255,255,255,0.25)"}}>·</span>
                <span className="modal-meta-item">🎬 {movie.director}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="modal-body">

          {/* Action buttons */}
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={onTrailer}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
              Watch Trailer
            </button>
            <button
              className={`btn btn-secondary${inWatchlist ? " active" : ""}`}
              onClick={() => setInWatchlist(p => !p)}
            >
              {inWatchlist ? "✓ Watchlisted" : "+ Watchlist"}
            </button>
            <button className="btn btn-secondary" onClick={handleShare}>
              {shareCopied ? "✓ Copied!" : "↗ Share"}
            </button>
          </div>

          {/* Stats bar */}
          <div className="stats-bar">
            <div className="stat-item">
              <div className="stat-val">{displayRating}</div>
              <div className="stat-label">Rating</div>
            </div>
            <div className="stat-item">
              <div className="stat-val">{movie.runtime}</div>
              <div className="stat-label">Runtime</div>
            </div>
            <div className="stat-item">
              <div className="stat-val">{movie.year}</div>
              <div className="stat-label">Year</div>
            </div>
            <div className="stat-item">
              <div className="stat-val">{movie.cast.length}</div>
              <div className="stat-label">Cast</div>
            </div>
          </div>

          {/* Synopsis */}
          <div className="modal-section-title">Synopsis</div>
          <p className="modal-desc">{movie.description}</p>
          <hr className="modal-divider" />

          {/* Cast */}
          <div className="modal-section-title">Cast</div>
          <div className="cast-grid">
            {movie.cast.map((m, i) => (
              <div key={i} className="cast-card">
                <div className="cast-avatar" aria-hidden="true">{m.initial}</div>
                <div className="cast-name" title={m.name}>{m.name}</div>
                <div className="cast-role" title={m.role}>{m.role}</div>
              </div>
            ))}
          </div>
          <hr className="modal-divider" />

          {/* Rating widget */}
          <div className="rating-widget" aria-label="Rate this film">
            <div className="rating-widget-title">Rate This Film</div>
            <div className="rating-widget-sub">Tap a star to leave your score</div>

            <div className="rating-stars-large">
              {[1,2,3,4,5].map(i => (
                <span
                  key={i}
                  className={["star", (ratingHover || userRating) >= i ? "filled" : ""].join(" ")}
                  style={{
                    fontSize: 34, cursor: "pointer",
                    transition: "transform 0.15s ease, color 0.15s ease",
                    transform: ratingHover === i ? "scale(1.38)" : "scale(1)",
                    display: "inline-block",
                  }}
                  onClick={() => onRate(movie.id, i)}
                  onMouseEnter={() => setRatingHover(i)}
                  onMouseLeave={() => setRatingHover(0)}
                  role="button" tabIndex={0}
                  aria-label={`Rate ${i} star${i > 1 ? "s" : ""}`}
                  onKeyDown={e => { if (e.key === "Enter" || e.key === " ") onRate(movie.id, i); }}
                >★</span>
              ))}
            </div>

            <div className="rating-feedback">
              {ratingHover
                ? RATING_LABELS[ratingHover]
                : userRating
                  ? `You rated: ${RATING_LABELS[userRating]}`
                  : ""}
            </div>

            {/* Progress bar */}
            <div className="avg-bar-row">
              <span className="avg-bar-label">Community avg</span>
              <div
                className="avg-bar-wrap"
                role="meter"
                aria-valuenow={parseFloat(displayRating)}
                aria-valuemin={0} aria-valuemax={5}
              >
                <div className="avg-bar-fill" style={{ width: `${barPct}%` }} />
              </div>
              <span className="avg-val">{displayRating}</span>
              <span className="avg-denom">/ 5</span>
            </div>
          </div>

        </div>{/* /modal-body */}
      </div>{/* /modal */}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   10. HeroSection
   ═══════════════════════════════════════════════════════════════════════════ */
function HeroSection({ movie, onOpen }) {
  const [bgLoaded, setBgLoaded] = useState(false);
  const [bgError,  setBgError]  = useState(false);

  return (
    <section className="hero" aria-label={`Featured: ${movie.title}`}>
      {/* Background */}
      {!bgError && (
        <div
          className="hero-bg"
          style={{
            backgroundImage: `url(${movie.backdrop})`,
            opacity: bgLoaded ? 1 : 0,
            transition: "opacity 0.9s ease",
          }}
        />
      )}
      {bgError && (
        <div className="hero-bg" style={{ background: "linear-gradient(135deg,#1a1a2e,#16213e)" }} />
      )}
      {/* Hidden probe image to detect load/error */}
      <img
        src={movie.backdrop} alt="" aria-hidden="true" style={{ display: "none" }}
        onLoad={() => setBgLoaded(true)}
        onError={() => setBgError(true)}
      />

      <div className="hero-overlay" aria-hidden="true" />

      <div className="hero-content">
        <div className="hero-badge">🔥 Featured Film</div>
        <div className="hero-title">{movie.title}</div>

        <div className="hero-meta">
          <span>{movie.year}</span>
          <span className="dot" aria-hidden="true">·</span>
          <span>{movie.runtime}</span>
          <span className="dot" aria-hidden="true">·</span>
          <span>{movie.genre}</span>
          <span className="dot" aria-hidden="true">·</span>
          <div className="hero-rating-display">
            <span aria-hidden="true">★</span>
            <span>{movie.rating}</span>
          </div>
        </div>

        <div className="hero-desc">{movie.description}</div>

        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => onOpen(movie)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.5" fill="none"/>
              <path d="M10 8l6 4-6 4V8z" fill="white"/>
            </svg>
            View Details
          </button>
          <button className="btn btn-secondary" onClick={() => onOpen(movie)}>
            Learn More
          </button>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   11. App — root component; owns all state
   ═══════════════════════════════════════════════════════════════════════════ */
function App() {
  /* ── Filter & sort ── */
  const [search,      setSearch]      = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const [activeYear,  setActiveYear]  = useState("All Years");
  const [sortBy,      setSortBy]      = useState("rating");

  /* ── Ratings map: { movieId: 1-5 } ── */
  const [userRatings, setUserRatings] = useState({});

  /* ── Modal state ── */
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [trailerMovie,  setTrailerMovie]  = useState(null);

  /* ── Toast queue ── */
  const [toasts, setToasts] = useState([]);

  /* ── Derived ── */
  const featured = MOVIES.find(m => m.featured) || MOVIES[0];

  /* addToast — push then auto-remove after 3 s */
  const addToast = useCallback((message, icon = "⭐") => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, icon }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  /* handleRate — store rating + show toast */
  const handleRate = useCallback((movieId, rating) => {
    setUserRatings(prev => ({ ...prev, [movieId]: rating }));
    const m = MOVIES.find(m => m.id === movieId);
    addToast(`You rated "${m?.title}" ${rating}/5 stars`);
  }, [addToast]);

  /* Filter pipeline */
  const filtered = MOVIES.filter(m => {
    const q = search.toLowerCase().trim();
    return (
      m.title.toLowerCase().includes(q) &&
      (activeGenre === "All" || m.genre === activeGenre) &&
      (activeYear === "All Years" || String(m.year) === activeYear)
    );
  }).sort((a, b) => {
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "year")   return b.year   - a.year;
    if (sortBy === "title")  return a.title.localeCompare(b.title);
    return 0;
  });

  /* Session stats */
  const ratedCount     = Object.keys(userRatings).length;
  const avgUserRating  = ratedCount
    ? (Object.values(userRatings).reduce((s,v) => s+v, 0) / ratedCount).toFixed(1)
    : null;

  const isFiltered  = activeGenre !== "All" || activeYear !== "All Years" || search.trim() !== "";
  const sectionLabel = isFiltered ? "Results" : "All Films";

  /* ── Render ── */
  return (
    <>
      {/* ════ HEADER ════ */}
      <header className="header">
        <div className="logo" role="banner">
          <div className="logo-icon" aria-hidden="true">🎬</div>
          <span className="logo-text">CineVault</span>
        </div>

        <div className="header-right">
          {/* Search */}
          <div className="search-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              className="search-input"
              type="search"
              placeholder="Search movies…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search movies"
            />
          </div>

          {/* Sort */}
          <select
            className="sort-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            aria-label="Sort by"
          >
            <option value="rating">Top Rated</option>
            <option value="year">Newest</option>
            <option value="title">A – Z</option>
          </select>
        </div>
      </header>

      {/* ════ HERO ════ */}
      <HeroSection movie={featured} onOpen={setSelectedMovie} />

      {/* ════ MAIN ════ */}
      <main className="main">
        {/* Filters */}
        <div className="filters-bar" role="group" aria-label="Filter movies">
          <span className="filters-label" aria-hidden="true">Genre</span>
          {GENRES.map(g => (
            <button
              key={g}
              className={`filter-chip${activeGenre === g ? " active" : ""}`}
              onClick={() => setActiveGenre(g)}
              aria-pressed={activeGenre === g}
            >{g}</button>
          ))}
          <select
            className="year-select"
            value={activeYear}
            onChange={e => setActiveYear(e.target.value)}
            aria-label="Filter by year"
          >
            {YEARS.map(y => <option key={y}>{y}</option>)}
          </select>
        </div>

        {/* Section header */}
        <div className="section-header">
          <h2 className="section-title">{sectionLabel}</h2>
          <span className="section-count">{filtered.length} film{filtered.length !== 1 ? "s" : ""}</span>
          {ratedCount > 0 && (
            <div className="section-stats" aria-live="polite">
              <span>You've rated {ratedCount}</span>
              <span>·</span>
              <span>avg <strong className="gold">{avgUserRating} ★</strong></span>
            </div>
          )}
        </div>

        {/* Grid or empty state */}
        {filtered.length === 0 ? (
          <div className="empty-state" role="status">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <h3>No movies found</h3>
            <p>Try a different search term or filter combination.</p>
          </div>
        ) : (
          <div className="movie-grid" role="list" aria-label={`${filtered.length} movies`}>
            {filtered.map((movie, idx) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                userRating={userRatings[movie.id]}
                onRate={handleRate}
                onClick={() => setSelectedMovie(movie)}
                delay={idx * 0.04}
              />
            ))}
          </div>
        )}
      </main>

      {/* ════ FOOTER ════ */}
      <footer className="footer">
        <div className="footer-logo">CineVault</div>
        <div className="footer-copy">© 2025 CineVault · Built with ♥ for cinema</div>
      </footer>

      {/* ════ MODALS ════ */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          userRating={userRatings[selectedMovie.id]}
          onRate={handleRate}
          onClose={() => setSelectedMovie(null)}
          onTrailer={() => { setTrailerMovie(selectedMovie); setSelectedMovie(null); }}
        />
      )}
      {trailerMovie && (
        <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
      )}

      <Toast toasts={toasts} />
    </>
  );
}

/* Bootstrap */
ReactDOM.createRoot(document.getElementById("root")).render(<App />);

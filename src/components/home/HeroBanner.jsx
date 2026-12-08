import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  Star,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Info,
} from "lucide-react";

import { backdropArt } from "../../utils/posterArt.js";
import { formatRuntime } from "../../utils/format.js";
import { useWatchlist } from "../../context/WatchlistContext.jsx";

export default function HeroBanner({ movies = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const { has, toggle } = useWatchlist();

  const total = movies.length;
  const movie = movies[index];

  useEffect(() => {
    if (paused || total < 2) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, 4000);

    return () => clearInterval(timer);
  }, [paused, total]);

  if (!movie) return null;

  const saved = has(movie.id);

  const previous = () => {
    setIndex((current) => (current - 1 + total) % total);
  };

  const next = () => {
    setIndex((current) => (current + 1) % total);
  };

  return (
    <section
      className="relative isolate min-h-[680px] overflow-hidden bg-ink sm:min-h-[740px]"
      aria-label="Featured movies"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background images */}
      {movies.map((item, i) => (
        <img
          key={item.id}
          src={item.backdrop || backdropArt(item.hue)}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-[1400ms] ease-in-out ${
            i === index ? "scale-100 opacity-100" : "scale-105 opacity-0"
          }`}
        />
      ))}

      {/* Cinematic overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/15 to-black/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,transparent_0%,rgba(0,0,0,0.2)_65%)]" />

      {/* Content */}
      <div
        key={movie.id}
        className="relative z-10 flex min-h-[680px] items-end px-5 pb-28 pt-32 sm:min-h-[740px] sm:px-10 sm:pb-32"
      >
        <div className="max-w-3xl animate-rise">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-gold-soft">
              Featured selection
            </span>

            <span className="text-xs text-zinc-300">
              {movie.genres?.join(" / ")}
            </span>
          </div>

          <h1 className="max-w-3xl font-display text-5xl font-bold leading-[1.05] tracking-wide text-white drop-shadow-2xl sm:text-7xl lg:text-8xl">
            {movie.title}
          </h1>

          {movie.tagline && (
            <p className="mt-5 font-display text-lg italic text-gold-soft sm:text-xl">
              {movie.tagline}
            </p>
          )}

          {/* Movie metadata */}
          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-zinc-300">
            <span className="flex items-center gap-2 font-bold text-gold">
              <Star size={17} fill="currentColor" />
              {Number(movie.rating || 0).toFixed(1)}
            </span>

            <span>{movie.year}</span>

            <span>{formatRuntime(movie.runtime)}</span>

            {movie.type && (
              <span className="rounded border border-white/20 px-2 py-1 text-xs">
                {movie.type}
              </span>
            )}
          </div>

          {/* Overview */}
          <p className="mt-6 max-w-xl text-sm leading-7 text-zinc-300 sm:text-base">
            {movie.overview}
          </p>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={`/movie/${movie.id}`}
              className="group inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-black shadow-lg shadow-gold/10 transition duration-300 hover:-translate-y-1 hover:bg-gold-soft"
            >
              <Info size={18} />
              Explore movie
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <button
              onClick={() => toggle(movie.id)}
              aria-pressed={saved}
              className={`inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold backdrop-blur-md transition duration-300 hover:-translate-y-1 ${
                saved
                  ? "border-gold/50 bg-gold/15 text-gold"
                  : "border-white/20 bg-white/10 text-white hover:border-gold hover:bg-white/15"
              }`}
            >
              {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}

              {saved ? "In Watchlist" : "Add to Watchlist"}
            </button>
          </div>
        </div>
      </div>

      {/* Slider controls */}
      {total > 1 && (
        <div className="absolute bottom-8 right-5 z-20 flex items-center gap-4 sm:right-10">
          <span className="mr-2 text-xs font-medium tabular-nums text-zinc-400">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>

          <button
            onClick={previous}
            aria-label="Previous featured movie"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition hover:border-gold hover:text-gold"
          >
            <ChevronLeft size={21} />
          </button>

          <button
            onClick={next}
            aria-label="Next featured movie"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition hover:border-gold hover:text-gold"
          >
            <ChevronRight size={21} />
          </button>
        </div>
      )}

      {/* Progress indicators */}
      {total > 1 && (
        <div className="absolute bottom-12 left-5 z-20 flex items-center gap-2 sm:left-10">
          {movies.map((item, i) => (
            <button
              key={item.id}
              onClick={() => setIndex(i)}
              aria-label={`Show ${item.title}`}
              aria-current={index === i ? "true" : undefined}
              className={`h-1 rounded-full transition-all duration-500 ${
                index === i
                  ? "w-12 bg-gold"
                  : "w-5 bg-white/35 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}

      {/* Bottom cinematic line */}
      <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
    </section>
  );
}

import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, Star, ArrowUpRight } from "lucide-react";
import MoviePoster from "./MoviePoster.jsx";
import { useWatchlist } from "../../context/WatchlistContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";

export default function MovieCard({ movie }) {
  const { has, toggle } = useWatchlist();
  const { showToast } = useToast();

  const saved = has(movie.id);

  const handleWatchlist = () => {
    toggle(movie.id);

    showToast({
      type: saved ? "warning" : "success",
      title: saved ? "REMOVED FROM WATCHLIST" : "ADDED TO WATCHLIST",
      message: saved
        ? `"${movie.title}" has been removed from your watchlist.`
        : `"${movie.title}" has been added to your watchlist.`,
    });
  };

  return (
    <article className="group relative w-40 shrink-0 snap-start sm:w-48">
      {/* Poster */}
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-lg transition-all duration-500 group-hover:-translate-y-1.5 group-hover:border-gold/50 group-hover:shadow-[0_12px_35px_rgba(232,184,75,0.12)]">
        <Link
          to={`/movie/${movie.id}`}
          aria-label={`${movie.title}, ${movie.year}. View details`}
          className="relative block overflow-hidden"
        >
          <MoviePoster
            movie={movie}
            className="transition-transform duration-700 ease-out group-hover:scale-110"
          />

          {/* Cinematic overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent opacity-90" />

          {/* Hover overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="flex items-center gap-2 rounded-full border border-white/30 bg-black/60 px-4 py-2 text-xs font-medium text-white backdrop-blur-md">
              View details
              <ArrowUpRight size={14} />
            </span>
          </div>

          {/* Rating and year */}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3">
            <span className="flex items-center gap-1 text-sm font-bold text-gold">
              <Star size={14} fill="currentColor" />
              {Number(movie.rating || 0).toFixed(1)}
            </span>

            <span className="rounded-md border border-white/10 bg-black/50 px-2 py-1 text-xs text-zinc-200 backdrop-blur-sm">
              {movie.year}
            </span>
          </div>

          {/* Type label */}
          {movie.type && (
            <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold backdrop-blur-md">
              {movie.type === "TV Series" ? "Series" : movie.type}
            </span>
          )}
        </Link>

        {/* Watchlist button */}
        <button
          onClick={handleWatchlist}
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${movie.title} from watchlist`
              : `Add ${movie.title} to watchlist`
          }
          className={`absolute right-2 top-2 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/15 backdrop-blur-md transition-all duration-300 ${
            saved
              ? "bg-crimson text-white"
              : "bg-black/60 text-white hover:scale-110 hover:border-gold/60 hover:bg-gold hover:text-black"
          }`}
        >
          {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
        </button>
      </div>

      {/* Movie information */}
      <div className="mt-3 space-y-1 px-0.5">
        <Link
          to={`/movie/${movie.id}`}
          className="block truncate text-sm font-semibold text-zinc-100 transition-colors duration-200 hover:text-gold"
        >
          {movie.title}
        </Link>

        <p className="truncate text-xs text-zinc-500">
          {movie.genres?.join(" · ") || "Uncategorized"}
        </p>
      </div>
    </article>
  );
}

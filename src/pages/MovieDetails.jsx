import { Link, useParams } from "react-router-dom";
import { Bookmark, BookmarkCheck, Clock, Film, Star, Play } from "lucide-react";
import useAsync from "../hooks/useAsync.js";
import usePageTitle from "../hooks/usePageTitle.js";
import { getMovieById } from "../services/movieService.js";
import { useWatchlist } from "../context/WatchlistContext.jsx";
import { backdropArt } from "../utils/posterArt.js";
import { formatRuntime, formatVotes } from "../utils/format.js";
import MoviePoster from "../components/movie/MoviePoster.jsx";
import MovieRow from "../components/home/MovieRow.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
const initials = (n) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("");
export default function MovieDetails() {
  const { id } = useParams();
  const { data: m, loading } = useAsync(() => getMovieById(id), [id]);
  const { has, toggle } = useWatchlist();
  usePageTitle(m?.title || "");
  if (loading)
    return (
      <div aria-busy="true">
        <Skeleton className="h-[55vh] rounded-none" />
        <div className="-mt-40 flex flex-col gap-8 px-5 sm:px-10 md:flex-row">
          <Skeleton className="aspect-[2/3] w-56 shrink-0 md:w-72" />
          <div className="flex-1 space-y-4 pt-24">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-24 w-full max-w-xl" />
          </div>
        </div>
      </div>
    );
  if (!m)
    return (
      <div className="pt-24">
        <EmptyState
          icon={Film}
          title="Film not found"
          text="This film isn't in the catalog. It may have been removed or the link is wrong."
        >
          <Link
            to="/explore"
            className="rounded-full bg-crimson px-6 py-3 font-semibold text-white hover:bg-crimson-deep"
          >
            Browse all films
          </Link>
        </EmptyState>
      </div>
    );
  const saved = has(m.id);
  return (
    <main>
      <div className="relative h-[55vh] min-h-[360px] overflow-hidden">
        <img
          src={m.backdrop || backdropArt(m.hue)}
          alt=""
          aria-hidden
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-black/30" />
      </div>
      <div className="relative -mt-44 flex flex-col gap-8 px-5 sm:px-10 md:flex-row md:gap-10">
        <MoviePoster
          movie={m}
          className="w-52 shrink-0 self-start rounded-xl shadow-2xl shadow-black/70 ring-1 ring-white/15 md:w-72"
        />
        <div className="md:pt-28">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-6xl">
            {m.title}
          </h1>
          <p className="mt-2 font-display text-lg italic text-zinc-400">
            {m.tagline}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-zinc-300">
            <span
              className="flex items-center gap-2 rounded-lg bg-gold px-3 py-1.5 text-ink"
              aria-label={`Rated ${m.rating} out of 10 from ${m.votes} votes`}
            >
              <Star size={18} fill="currentColor" />
              <span className="text-lg font-bold">{m.rating.toFixed(1)}</span>
              <span className="text-sm opacity-70">/10</span>
            </span>
            <span className="text-sm text-zinc-400">
              {formatVotes(m.votes)} votes
            </span>
            <span>{m.year}</span>
            <span className="flex items-center gap-1.5">
              <Clock size={16} />
              {formatRuntime(m.runtime)}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {m.genres.map((g) => (
              <Link
                key={g}
                to={`/explore?genre=${encodeURIComponent(g)}`}
                className="rounded-full border border-white/20 px-3.5 py-1 text-sm text-zinc-200 transition hover:border-gold hover:text-gold"
              >
                {g}
              </Link>
            ))}
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-zinc-300">
            {m.overview}
          </p>

          {(m.director || m.writer) && (
            <dl className="mt-6 flex flex-wrap gap-10 text-sm">
              {m.director && (
                <div>
                  <dt className="text-zinc-500">Directed by</dt>
                  <dd className="mt-1 text-base text-white">{m.director}</dd>
                </div>
              )}

              {m.writer && (
                <div>
                  <dt className="text-zinc-500">Written by</dt>
                  <dd className="mt-1 text-base text-white">{m.writer}</dd>
                </div>
              )}
            </dl>
          )}
          <Link
            to={`/watch/${m.id}`}
            className="mt-7 mr-3 inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 font-semibold text-white transition hover:bg-crimson-deep"
          >
            <Play size={18} fill="currentColor" />
            Watch Movie
          </Link>

          <button
            onClick={() => toggle(m.id)}
            aria-pressed={saved}
            className={`mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition ${saved ? "bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20" : "bg-crimson text-white hover:bg-crimson-deep"}`}
          >
            {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            {saved ? "In your watchlist" : "Add to watchlist"}
          </button>
        </div>
      </div>
      {m.cast?.length > 0 && (
        <section className="mt-14 px-5 sm:px-10" aria-label="Cast">
          <h2 className="mb-5 font-display text-2xl font-bold text-white sm:text-3xl">
            Cast
          </h2>
          <ul className="no-scrollbar flex gap-6 overflow-x-auto pb-3">
            {m.cast.map((c) => (
              <li key={c.name} className="w-28 shrink-0 text-center">
                <span
                  className="mx-auto grid h-24 w-24 overflow-hidden place-items-center rounded-full font-display text-2xl text-white ring-1 ring-white/15"
                  style={{
                    background: `linear-gradient(135deg, hsl(${(m.hue + c.name.length * 9) % 360},45%,32%), #101015)`,
                  }}
                >
                  {c.photo ? (
                    <img
                      src={c.photo}
                      alt={c.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    initials(c.name)
                  )}
                </span>
                <p className="mt-2 text-sm font-medium text-white">{c.name}</p>
                <p className="text-xs text-zinc-500">{c.role}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-8">
        <MovieRow title="Similar films" movies={m.similar} />
      </div>
    </main>
  );
}

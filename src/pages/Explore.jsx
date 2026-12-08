import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SearchX, X } from "lucide-react";
import useAsync from "../hooks/useAsync.js";
import useDebounce from "../hooks/useDebounce.js";
import usePageTitle from "../hooks/usePageTitle.js";
import { getFilterOptions, getMovies } from "../services/movieService.js";
import MovieCard from "../components/movie/MovieCard.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
const SORTS = [
  ["popularity", "Most popular"],
  ["rating", "Highest rated"],
  ["newest", "Newest"],
  ["title", "Title A to Z"],
];
const selectCls =
  "rounded-lg border border-white/15 bg-ink-surface px-3 py-2.5 text-sm text-white outline-none transition hover:border-white/40 focus:border-gold";
export default function Explore() {
  usePageTitle("Explore");
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "",
    genre = params.get("genre") || "",
    year = params.get("year") || "",
    sort = params.get("sort") || "popularity";
  const [text, setText] = useState(q);
  const dText = useDebounce(text, 300);
  const { genres, years } = getFilterOptions();

  const genresParam = params.get("genres") || "";
  const selectedGenres = genresParam
    ? genresParam.split(",").filter(Boolean)
    : genre
      ? [genre]
      : [];
  const set = (k, v) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        v && !(k === "sort" && v === "popularity") ? n.set(k, v) : n.delete(k);
        return n;
      },
      { replace: true },
    );
  useEffect(() => {
    if (dText !== q) set("q", dText.trim()); /* eslint-disable-next-line */
  }, [dText]);
  useEffect(() => {
    setText(q);
  }, [q]);
  const { data, loading } = useAsync(
    () =>
      getMovies({
        q,
        genre: "",
        genres: selectedGenres,
        year,
        sort,
      }),
    [q, genresParam, genre, year, sort],
  );
  const filtered = q || selectedGenres.length || year;
  const clear = () => {
    setText("");
    setParams({}, { replace: true });
  };
  return (
    <main className="min-h-[70vh] px-5 pb-10 pt-28 sm:px-10">
      <h1 className="font-display text-4xl font-bold text-white">Explore</h1>
      <div className="mt-6 flex flex-col gap-3 lg:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search films</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            size={18}
          />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by title"
            className="w-full rounded-lg border border-white/15 bg-ink-surface py-2.5 pl-10 pr-3 text-white outline-none placeholder:text-zinc-600 focus:border-gold"
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <select
            aria-label="Genre"
            value={genre}
            onChange={(e) => set("genre", e.target.value)}
            className={selectCls}
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select
            aria-label="Release year"
            value={year}
            onChange={(e) => set("year", e.target.value)}
            className={selectCls}
          >
            <option value="">Any year</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => set("sort", e.target.value)}
            className={`${selectCls} col-span-2 sm:col-span-1`}
          >
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div
        className="mt-4 flex min-h-8 items-center gap-4 text-sm text-zinc-400"
        aria-live="polite"
      >
        {!loading && data && (
          <span>
            {data.length} {data.length === 1 ? "film" : "films"}
          </span>
        )}
        {filtered && (
          <button
            onClick={clear}
            className="flex items-center gap-1 text-gold hover:text-gold-soft"
          >
            <X size={14} />
            Clear filters
          </button>
        )}
      </div>
      {loading ? (
        <div
          aria-busy="true"
          className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="aspect-[2/3]" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No films match"
          text="Try a shorter title or remove a filter."
        >
          <button
            onClick={clear}
            className="rounded-full bg-crimson px-6 py-3 font-semibold text-white hover:bg-crimson-deep"
          >
            Clear filters
          </button>
        </EmptyState>
      ) : (
        <div className="mt-4 grid grid-cols-2 justify-items-center gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 [&>article]:w-full">
          {data.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </main>
  );
}

import { Link } from "react-router-dom";
import { Bookmark, Compass, Star } from "lucide-react";
import { MOVIES } from "../../data/movies.js";
import MoviePoster from "../movie/MoviePoster.jsx";

const withPoster = MOVIES.filter((m) => m.poster);
const FEATURES = [
  {
    icon: Bookmark,
    title: "Save what you love",
    text: "Build a watchlist that stays on your device.",
  },
  {
    icon: Compass,
    title: "Find your next film",
    text: "Browse by genre, release year and rating.",
  },
  {
    icon: Star,
    title: "See what's rising",
    text: "Trending and top rated, always one click away.",
  },
];

export function AuthFeatures() {
  return (
    <aside className="hidden max-w-xs justify-self-end xl:block">
      <h2 className="font-display text-4xl font-bold leading-tight text-white">
        Your cinema,
        <br />
        <span className="text-gold">your list.</span>
      </h2>
      <ul className="mt-7 space-y-5">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold/30 bg-black/50 text-gold">
              <Icon size={18} />
            </span>
            <span>
              <span className="block font-medium text-white">{title}</span>
              <span className="text-sm text-zinc-400">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

const FAN = [
  "-rotate-6 left-0 top-12 z-10",
  "left-[88px] top-0 z-20",
  "rotate-6 left-[176px] top-12 z-10",
];

export function AuthTrending() {
  const top = [...withPoster]
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 3);
  return (
    <aside className="hidden justify-self-start xl:block">
      <div className="relative h-80 w-80">
        {top.map((m, i) => (
          <Link
            key={m.id}
            to={`/movie/${m.id}`}
            aria-label={`${m.title}, view details`}
            className={`absolute w-36 overflow-hidden rounded-xl shadow-2xl shadow-black/70 ring-1 ring-white/20 transition duration-300 hover:z-30 hover:-translate-y-2 ${FAN[i]}`}
          >
            <MoviePoster movie={m} />
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-gold">
              <Star size={11} fill="currentColor" />
              {m.rating.toFixed(1)}
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-2 font-display text-xl text-white">
        Trending now on MovieNexus
      </p>
    </aside>
  );
}

export function PosterMarquee() {
  const strip = withPoster.slice(0, 16);
  return (
    <div
      aria-hidden="true"
      className="mb-3 hidden w-full overflow-hidden opacity-70 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] [@media(min-height:820px)]:block"
    >
      <style>{`@keyframes auth-marquee{to{transform:translateX(-50%)}}
.auth-marquee{animation:auth-marquee 70s linear infinite}
@media (prefers-reduced-motion: reduce){.auth-marquee{animation:none}}`}</style>
      <div className="auth-marquee flex w-max">
        {[...strip, ...strip].map((m, i) => (
          <div
            key={i}
            className="mr-3 w-14 shrink-0 overflow-hidden rounded-md ring-1 ring-white/10"
          >
            <MoviePoster movie={m} />
          </div>
        ))}
      </div>
    </div>
  );
}

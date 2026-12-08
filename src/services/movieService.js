// Async API-shaped layer. Replace internals with TMDB (or any API) without touching components.
import { MOVIES, GENRES, FEATURED_IDS } from "../data/movies.js";
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
const sorted = (key) =>
  [...MOVIES].sort((a, b) => b[key] - a[key] || b.rating - a.rating);

export async function getHomeData() {
  await wait();
  return {
    featured: FEATURED_IDS.map((id) => MOVIES.find((m) => m.id === id)),
    trending: sorted("popularity").slice(0, 10),
    popular: sorted("votes").slice(0, 10),
    latest: sorted("year").slice(0, 10),
    topRated: sorted("rating").slice(0, 10),
    genreRows: GENRES.slice(0, 4).map((g) => ({
      genre: g,
      movies: MOVIES.filter((m) => m.genres.includes(g)),
    })),
  };
}
export async function getMoviesByIds(ids) {
  await wait(300);
  return ids.map((id) => MOVIES.find((m) => m.id === id)).filter(Boolean);
}

import { CREW_POOL, CHARACTERS } from "../data/people.js";

export async function getMovieById(id) {
  await wait(350);

  const m = MOVIES.find((movie) => movie.id === id);

  if (!m) return null;

  const similar = MOVIES.filter((movie) => movie.id !== id)
    .map((movie) => ({
      movie,
      score: movie.genres.filter((genre) => m.genres.includes(genre)).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.movie.rating - a.movie.rating)
    .slice(0, 10)
    .map((item) => item.movie);

  return {
    ...m,
    cast: m.cast ?? [],
    director: m.director ?? null,
    writer: m.writer ?? null,
    similar,
  };
}

const SORTS = {
  popularity: (a, b) => b.popularity - a.popularity,
  rating: (a, b) => b.rating - a.rating,
  newest: (a, b) => b.year - a.year || b.rating - a.rating,
  title: (a, b) => a.title.localeCompare(b.title),
};

export async function getMovies({
  q = "",
  genre = "",
  genres = [],
  year = "",
  sort = "popularity",
} = {}) {
  await wait(300);

  const s = q.trim().toLowerCase();
  const selectedGenres = [...new Set([...(genre ? [genre] : []), ...genres])];

  return MOVIES.filter(
    (m) =>
      (!s || m.title.toLowerCase().includes(s)) &&
      (!selectedGenres.length ||
        selectedGenres.every((g) => m.genres.includes(g))) &&
      (!year || String(m.year) === year),
  ).sort(SORTS[sort] || SORTS.popularity);
}

export const getFilterOptions = () => ({
  genres: GENRES,
  years: [...new Set(MOVIES.map((m) => m.year))].sort((a, b) => b - a),
});
export async function getGenres() {
  await wait(250);
  return GENRES.map((name) => {
    const list = MOVIES.filter((m) => m.genres.includes(name));
    return { name, count: list.length, hue: list[0].hue };
  });
}

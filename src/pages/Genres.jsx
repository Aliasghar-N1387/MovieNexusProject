import { Link } from 'react-router-dom';
import useAsync from '../hooks/useAsync.js';
import usePageTitle from '../hooks/usePageTitle.js';
import { getGenres } from '../services/movieService.js';
import Skeleton from '../components/ui/Skeleton.jsx';
export default function Genres() {
  usePageTitle('Genres');
  const { data, loading } = useAsync(getGenres, []);
  return (
    <main className="min-h-[70vh] px-5 pb-10 pt-28 sm:px-10">
      <h1 className="font-display text-4xl font-bold text-white">Genres</h1>
      <p className="mt-1 text-zinc-400">Pick a genre to see every film in it.</p>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" aria-busy={loading}>
        {loading ? Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-32" />) : data.map((g) => (
          <Link key={g.name} to={`/explore?genre=${encodeURIComponent(g.name)}`}
            className="group relative flex h-32 flex-col justify-end overflow-hidden rounded-xl p-4 ring-1 ring-white/10 transition hover:ring-gold/60"
            style={{ background: `linear-gradient(145deg, hsl(${g.hue},55%,28%), #101015 85%)` }}>
            <span className="font-display text-2xl font-bold text-white transition group-hover:text-gold">{g.name}</span>
            <span className="text-sm text-zinc-300">{g.count} {g.count === 1 ? 'film' : 'films'}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}

import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import useAsync from '../hooks/useAsync.js';
import { getMoviesByIds } from '../services/movieService.js';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import MovieCard from '../components/movie/MovieCard.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useFeedback } from '../context/FeedbackContext.jsx';
export default function Watchlist() {
  const { ids, clear } = useWatchlist();
  const { toast, confirm } = useFeedback();
  const removeAll = async () => {
    const accepted = await confirm({
      title: 'Clear your watchlist?',
      message: `This will remove all ${ids.length} saved films from this browser. This action cannot be undone.`,
      confirmText: 'Remove all',
      cancelText: 'Keep films',
      tone: 'danger',
    });
    if (accepted) {
      clear();
      toast('Your watchlist has been cleared.', 'success');
    }
  };
  const { data, loading } = useAsync(() => getMoviesByIds(ids), [ids.join(',')]);
  return (
    <main className="min-h-[70vh] px-5 pb-10 pt-28 sm:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Your watchlist</h1>
          <p className="mt-1 text-zinc-400">{ids.length === 0 ? 'Nothing saved yet.' : `${ids.length} saved on this device.`}</p>
        </div>
        {ids.length > 0 && <button onClick={removeAll} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white transition hover:border-crimson hover:text-crimson">Clear watchlist</button>}
      </div>
      {ids.length === 0 ? (
        <EmptyState icon={Bookmark} title="Your watchlist is empty" text="Tap the bookmark on any film to save it here.">
          <Link to="/" className="rounded-full bg-crimson px-6 py-3 font-semibold text-white hover:bg-crimson-deep">Browse films</Link>
        </EmptyState>
      ) : loading && !data ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">{ids.map((id) => <Skeleton key={id} className="aspect-[2/3]" />)}</div>
      ) : (
        <div className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 [&>article]:w-full">
          {(data || []).map((m) => <MovieCard key={m.id} movie={m} />)}
        </div>
      )}
    </main>
  );
}

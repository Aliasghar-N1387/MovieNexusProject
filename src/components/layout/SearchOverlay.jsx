import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import useDebounce from '../../hooks/useDebounce.js';
import useAsync from '../../hooks/useAsync.js';
import { getMovies } from '../../services/movieService.js';
import MoviePoster from '../movie/MoviePoster.jsx';
export default function SearchOverlay({ onClose }) {
  const [q, setQ] = useState('');
  const dq = useDebounce(q, 250);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { data, loading } = useAsync(() => (dq.trim() ? getMovies({ q: dq }) : Promise.resolve([])), [dq]);
  useEffect(() => {
    inputRef.current?.focus();
    const key = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [onClose]);
  const submit = (e) => { e.preventDefault(); onClose(); navigate(`/explore?q=${encodeURIComponent(q.trim())}`); };
  const results = (data || []).slice(0, 6);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/95 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Search films">
      <div className="mx-auto max-w-2xl px-5 pt-20">
        <form onSubmit={submit} className="flex items-center gap-3 border-b border-white/20 pb-3">
          <Search className="text-gold" size={22} />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by film title" aria-label="Search by film title"
            className="w-full bg-transparent font-display text-2xl text-white outline-none placeholder:text-zinc-600" />
          <button type="button" onClick={onClose} aria-label="Close search" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-zinc-300 hover:text-white"><X size={22} /></button>
        </form>
        <div className="mt-6" aria-live="polite">
          {!dq.trim() && <p className="text-zinc-500">Type a title to see matches.</p>}
          {dq.trim() && loading && <p className="text-zinc-500">Searching…</p>}
          {dq.trim() && !loading && results.length === 0 && <p className="text-zinc-400">No films match "{dq}". Try a different title.</p>}
          <ul className="space-y-2">
            {results.map((m) => (
              <li key={m.id}>
                <Link to={`/movie/${m.id}`} onClick={onClose} className="flex items-center gap-4 rounded-lg p-2 transition hover:bg-white/5">
                  <MoviePoster movie={m} className="w-12 rounded" />
                  <span><span className="block font-medium text-white">{m.title}</span><span className="text-sm text-zinc-500">{m.year}, {m.genres.join(', ')}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          {dq.trim() && !loading && results.length > 0 && (
            <Link to={`/explore?q=${encodeURIComponent(dq.trim())}`} onClick={onClose} className="mt-4 inline-block text-sm font-medium text-gold hover:text-gold-soft">See all results in Explore</Link>
          )}
        </div>
      </div>
    </div>
  );
}

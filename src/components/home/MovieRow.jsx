import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from '../movie/MovieCard.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
export default function MovieRow({ title, movies }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ left: false, right: true });
  const update = useCallback(() => {
    const el = ref.current; if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => { update(); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update); }, [update]);
  const go = (dir) => ref.current.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  const arrow = (dir, show, Icon, label) => (
    <button onClick={() => go(dir)} disabled={!show} aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white transition hover:border-gold hover:text-gold disabled:opacity-25 disabled:hover:border-white/15 disabled:hover:text-white">
      <Icon size={18} />
    </button>
  );
  return (
    <section className="py-5" aria-label={title}>
      <SectionHeading title={title}>
        <div className="hidden gap-2 sm:flex">
          {arrow(-1, edge.left, ChevronLeft, `Scroll ${title} left`)}
          {arrow(1, edge.right, ChevronRight, `Scroll ${title} right`)}
        </div>
      </SectionHeading>
      <div ref={ref} onScroll={update} className="no-scrollbar flex snap-x gap-4 overflow-x-auto scroll-smooth px-5 pb-3 pt-1 sm:px-10">
        {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  );
}

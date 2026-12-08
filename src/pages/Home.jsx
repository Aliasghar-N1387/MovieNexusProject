import { TriangleAlert } from "lucide-react";
import useAsync from "../hooks/useAsync.js";
import { getHomeData } from "../services/movieService.js";
import HeroBanner from "../components/home/HeroBanner.jsx";
import MovieRow from "../components/home/MovieRow.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
export default function Home() {
  const { data, loading, error } = useAsync(getHomeData, []);
  if (error)
    return (
      <div className="pt-24">
        <EmptyState
          icon={TriangleAlert}
          title="Films didn't load"
          text="Check your connection and reload the page."
        />
      </div>
    );
  if (loading)
    return (
      <div aria-busy="true">
        <Skeleton className="h-[82vh] min-h-[560px] rounded-none" />
        <div className="flex gap-4 overflow-hidden px-5 py-8 sm:px-10">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="aspect-[2/3] w-40 shrink-0 sm:w-48" />
          ))}
        </div>
      </div>
    );
  return (
    <>
      <HeroBanner movies={data.featured} />
      <div className="relative -mt-10">
        <MovieRow title="Trending now" movies={data.trending} />
        <MovieRow title="Popular" movies={data.popular} />
        <MovieRow title="Latest releases" movies={data.latest} />
        <MovieRow title="Top rated" movies={data.topRated} />
        {data.genreRows.map((r) => (
          <MovieRow key={r.genre} title={r.genre} movies={r.movies} />
        ))}
      </div>
    </>
  );
}

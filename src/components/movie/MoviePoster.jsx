import { posterArt } from "../../utils/posterArt.js";
export default function MoviePoster({ movie, className = "" }) {
  const fallback = posterArt(movie.title, movie.hue);
  return (
    <img
      src={movie.poster || fallback}
      alt={`${movie.title} poster`}
      loading="lazy"
      draggable="false"
      onError={(e) => {
        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
      }}
      className={`aspect-[2/3] w-full object-cover ${className}`}
    />
  );
}

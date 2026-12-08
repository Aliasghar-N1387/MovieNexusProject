import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  SkipBack,
  SkipForward,
  Settings2,
  MonitorPlay,
  PictureInPicture2,
  Check,
  RotateCcw,
  Film,
} from "lucide-react";

import useAsync from "../hooks/useAsync.js";
import usePageTitle from "../hooks/usePageTitle.js";
import { getMovieById } from "../services/movieService.js";

export default function WatchMovie() {
  const { id } = useParams();
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const hideTimer = useRef(null);
  const restored = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [theater, setTheater] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [resumeAvailable, setResumeAvailable] = useState(false);
  const [resumePoint, setResumePoint] = useState(0);
  const [pip, setPip] = useState(false);

  const { data: movie, loading } = useAsync(() => getMovieById(id), [id]);

  usePageTitle(movie?.title || "MovieNexus Player");

  const storageKey = `movenexus-progress-${id}`;

  const formatTime = (time) => {
    if (!Number.isFinite(time)) return "00:00";

    const h = Math.floor(time / 3600);
    const m = Math.floor((time % 3600) / 60);
    const s = Math.floor(time % 60);

    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${m}:${String(s).padStart(2, "0")}`;
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(console.error);
    } else {
      video.pause();
    }
  };

  const seek = (seconds) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;

    video.currentTime = Math.max(
      0,
      Math.min(video.duration, video.currentTime + seconds),
    );
  };

  const changeVolume = (value) => {
    const video = videoRef.current;
    const next = Number(value);

    setVolume(next);

    if (video) {
      video.volume = next;
      video.muted = next === 0;
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.muted || video.volume === 0) {
      video.muted = false;
      video.volume = 0.7;
      setVolume(0.7);
    } else {
      video.muted = true;
      setVolume(0);
    }
  };

  const changeSpeed = (value) => {
    const next = Number(value);
    setSpeed(next);

    if (videoRef.current) {
      videoRef.current.playbackRate = next;
    }

    setSettingsOpen(false);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await playerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  const togglePip = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch (error) {
      console.error("Picture in Picture error:", error);
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
  };

  const handleLoadedMetadata = (e) => {
    const video = e.currentTarget;
    setDuration(video.duration);

    if (restored.current) return;
    restored.current = true;

    const saved = Number(localStorage.getItem(storageKey));

    if (Number.isFinite(saved) && saved > 10 && saved < video.duration - 15) {
      setResumePoint(saved);
      setResumeAvailable(true);
    }
  };

  const resumePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = resumePoint;
    setCurrentTime(resumePoint);
    setResumeAvailable(false);
    video.play().catch(console.error);
  };

  useEffect(() => {
    const handleFullscreen = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };

    const handlePip = () => {
      setPip(Boolean(document.pictureInPictureElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreen);
    document.addEventListener("enterpictureinpicture", handlePip);
    document.addEventListener("leavepictureinpicture", handlePip);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreen);
      document.removeEventListener("enterpictureinpicture", handlePip);
      document.removeEventListener("leavepictureinpicture", handlePip);
    };
  }, []);

  useEffect(() => {
    if (playing && showControls) {
      clearTimeout(hideTimer.current);

      hideTimer.current = setTimeout(() => {
        setShowControls(false);
        setSettingsOpen(false);
      }, 3000);
    }

    return () => clearTimeout(hideTimer.current);
  }, [playing, showControls]);

  useEffect(() => {
    const handleKeyboard = (e) => {
      if (
        e.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
      )
        return;

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }

      if (e.code === "ArrowRight") seek(10);
      if (e.code === "ArrowLeft") seek(-10);
      if (e.key.toLowerCase() === "m") toggleMute();
      if (e.key.toLowerCase() === "f") toggleFullscreen();

      setShowControls(true);
    };

    window.addEventListener("keydown", handleKeyboard);

    return () => window.removeEventListener("keydown", handleKeyboard);
  });

  useEffect(() => {
    return () => {
      clearTimeout(hideTimer.current);
    };
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-ink animate-pulse" />;
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-ink pt-32 text-center text-white">
        Movie not found
      </div>
    );
  }

  if (!movie.video) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070708] px-5 pt-20 text-white">
        <section className="max-w-xl text-center">
          <Film className="mx-auto mb-5 text-red-500" size={42} />
          <h1 className="text-2xl font-bold">{movie.title}</h1>
          <p className="mt-4 leading-7 text-zinc-400">
            This is a demo movie catalog. A playable video file has not been
            included for this title, so playback is not available yet.
          </p>
          <Link
            to={`/movie/${movie.id}`}
            className="mt-7 inline-flex rounded-full bg-red-600 px-6 py-3 font-semibold text-white transition hover:bg-red-500"
          >
            Back to movie details
          </Link>
        </section>
      </main>
    );
  }

  const progress = duration ? (currentTime / duration) * 100 : 0;

  const remaining = Math.max(0, duration - currentTime);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070708] text-white">
      {/* Cinematic Background */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[700px] bg-cover bg-center opacity-20 blur-3xl"
        style={{
          backgroundImage: `url("${movie.backdrop || movie.poster || ""}")`,
        }}
      />

      <div className="relative mx-auto max-w-[1550px] px-4 pb-20 pt-24 sm:px-8">
        {/* Navigation */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            to={`/movie/${movie.id}`}
            className="group flex items-center gap-3 text-sm text-zinc-400 transition hover:text-white"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 transition group-hover:border-red-500">
              <ArrowLeft size={18} />
            </span>
            Back to movie
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 sm:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            <span className="text-[10px] font-bold tracking-[0.25em] text-zinc-300">
              MOVIENEXUS
            </span>
          </div>
        </div>

        {/* Movie Header */}
        <div className="mb-7 flex items-center gap-4">
          {movie.poster && (
            <img
              src={movie.poster}
              alt={movie.title}
              className="hidden h-24 w-16 rounded-lg border border-white/10 object-cover shadow-xl sm:block"
            />
          )}

          <div className="min-w-0">
            <span className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-red-500">
              <Film size={13} />
              Now Playing
            </span>

            <h1 className="truncate text-2xl font-bold sm:text-4xl">
              {movie.title}
            </h1>

            <p className="mt-2 text-xs text-zinc-500">
              {movie.year}
              {movie.genres?.length > 0 && ` • ${movie.genres.join(" / ")}`}
            </p>
          </div>
        </div>

        {/* Player */}
        <div
          ref={playerRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => playing && setShowControls(false)}
          onTouchStart={handleMouseMove}
          className={`group relative mx-auto overflow-hidden border border-white/10 bg-black shadow-[0_30px_100px_rgba(0,0,0,0.8)] ${
            theater ? "max-w-none rounded-none" : "max-w-6xl rounded-2xl"
          }`}
        >
          <div
            className="relative aspect-video bg-black"
            onClick={togglePlay}
            onDoubleClick={toggleFullscreen}
            style={{ cursor: playing && !showControls ? "none" : "default" }}
          >
            <video
              ref={videoRef}
              className="h-full w-full object-contain"
              playsInline
              preload="metadata"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={(e) => {
                const time = e.currentTarget.currentTime;
                setCurrentTime(time);

                if (time > 0) {
                  localStorage.setItem(storageKey, String(time));
                }
              }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setPlaying(false);
                localStorage.removeItem(storageKey);
              }}
            >
              <source src={movie.video} />
              Your browser does not support video playback.
            </video>

            {/* Cinematic Top Gradient */}
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/80 to-transparent transition-opacity duration-500 ${
                showControls ? "opacity-100" : "opacity-0"
              }`}
            />

            {/* Center Play */}
            {!playing && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-red-600/90 shadow-[0_0_70px_rgba(220,38,38,0.5)] transition duration-300 hover:scale-110 hover:bg-red-500"
              >
                <Play size={34} fill="white" />
              </button>
            )}

            {/* Resume Dialog */}
            {resumeAvailable && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-24 left-1/2 z-30 w-[90%] max-w-sm -translate-x-1/2 rounded-2xl border border-white/10 bg-[#151519]/95 p-5 shadow-2xl backdrop-blur-xl"
              >
                <div className="mb-3 flex items-center gap-3">
                  <RotateCcw className="text-red-500" />
                  <h3 className="font-bold">Continue Watching?</h3>
                </div>

                <p className="mb-4 text-sm text-zinc-400">
                  You stopped at {formatTime(resumePoint)}. Would you like to
                  continue?
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={resumePlayback}
                    className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-bold transition hover:bg-red-500"
                  >
                    Continue
                  </button>

                  <button
                    onClick={() => {
                      localStorage.removeItem(storageKey);
                      setResumeAvailable(false);
                    }}
                    className="flex-1 rounded-lg border border-white/10 py-2 text-sm text-zinc-300 hover:bg-white/10"
                  >
                    Start Over
                  </button>
                </div>
              </div>
            )}

            {/* Player Overlay Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/80 to-transparent px-4 pb-5 pt-20 transition-all duration-500 sm:px-7 ${
                showControls
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-4 opacity-0"
              }`}
            >
              {/* Progress */}
              <div className="group/progress relative mb-5 flex h-4 items-center">
                <div className="absolute h-1 w-full rounded-full bg-white/20" />

                <div
                  className="absolute h-1 rounded-full bg-red-600 shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                  style={{ width: `${progress}%` }}
                />

                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  step="0.1"
                  value={Math.min(currentTime, duration || 0)}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    videoRef.current.currentTime = value;
                    setCurrentTime(value);
                  }}
                  className="absolute z-10 h-full w-full cursor-pointer opacity-0"
                  aria-label="Seek video"
                />

                <span
                  className="pointer-events-none absolute h-3 w-3 rounded-full bg-red-500 opacity-0 shadow-[0_0_12px_red] transition group-hover/progress:opacity-100"
                  style={{
                    left: `${progress}%`,
                    transform: "translateX(-50%)",
                  }}
                />
              </div>

              {/* Bottom Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-5">
                  <button onClick={togglePlay} className="hover:text-red-500">
                    {playing ? <Pause size={23} /> : <Play size={23} />}
                  </button>

                  <button
                    onClick={() => seek(-10)}
                    className="text-zinc-300 hover:text-white"
                  >
                    <SkipBack size={21} />
                  </button>

                  <button
                    onClick={() => seek(10)}
                    className="text-zinc-300 hover:text-white"
                  >
                    <SkipForward size={21} />
                  </button>

                  <button
                    onClick={toggleMute}
                    className="text-zinc-300 hover:text-white"
                  >
                    {volume === 0 ? (
                      <VolumeX size={21} />
                    ) : (
                      <Volume2 size={21} />
                    )}
                  </button>

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => changeVolume(e.target.value)}
                    className="hidden w-20 cursor-pointer accent-red-500 sm:block"
                    aria-label="Volume"
                  />

                  <div className="text-[11px] tabular-nums text-zinc-300 sm:text-xs">
                    {formatTime(currentTime)}
                    <span className="px-1 text-zinc-600">/</span>
                    {formatTime(duration)}
                    <span className="ml-2 hidden text-zinc-500 md:inline">
                      -{formatTime(remaining)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Speed Settings */}
                  <div className="relative">
                    <button
                      onClick={() => setSettingsOpen(!settingsOpen)}
                      className="flex items-center gap-1 text-zinc-300 transition hover:text-red-500"
                    >
                      <Settings2 size={21} />
                      <span className="hidden text-xs sm:inline">{speed}x</span>
                    </button>

                    {settingsOpen && (
                      <div className="absolute bottom-12 right-0 z-50 w-48 rounded-xl border border-white/10 bg-[#151519] p-3 shadow-2xl">
                        <p className="mb-3 border-b border-white/10 pb-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
                          Playback Speed
                        </p>

                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((value) => (
                          <button
                            key={value}
                            onClick={() => changeSpeed(value)}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-white/10 ${
                              speed === value ? "text-red-500" : "text-zinc-300"
                            }`}
                          >
                            {value === 1 ? "Normal" : `${value}x`}
                            {speed === value && <Check size={15} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Picture in Picture */}
                  <button
                    onClick={togglePip}
                    title="Picture in Picture"
                    className={`hidden transition hover:text-red-500 sm:block ${
                      pip ? "text-red-500" : "text-zinc-300"
                    }`}
                  >
                    <PictureInPicture2 size={21} />
                  </button>

                  {/* Theater */}
                  <button
                    onClick={() => setTheater(!theater)}
                    title="Theater Mode"
                    className={`hidden transition hover:text-red-500 sm:block ${
                      theater ? "text-red-500" : "text-zinc-300"
                    }`}
                  >
                    <MonitorPlay size={21} />
                  </button>

                  {/* Fullscreen */}
                  <button
                    onClick={toggleFullscreen}
                    title="Fullscreen"
                    className="text-zinc-300 transition hover:text-red-500"
                  >
                    {fullscreen ? (
                      <Minimize size={21} />
                    ) : (
                      <Maximize size={21} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row">
            <div className="max-w-3xl">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-500">
                Movie Details
              </span>

              <h2 className="mt-2 text-xl font-bold">About {movie.title}</h2>

              <p className="mt-3 text-sm leading-8 text-zinc-400">
                {movie.overview}
              </p>
            </div>

            <div className="h-fit min-w-52 rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <div className="mb-3 flex items-center gap-2">
                <Film size={17} className="text-red-500" />
                <span className="font-bold tracking-widest">MOVIENEXUS</span>
              </div>

              <p className="text-xs text-zinc-500">
                Your personal cinema experience.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

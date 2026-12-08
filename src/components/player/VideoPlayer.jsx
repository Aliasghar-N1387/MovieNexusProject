import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Settings2,
} from "lucide-react";

const formatTime = (time) => {
  if (!Number.isFinite(time)) return "0:00";

  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = Math.floor(time % 60);

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export default function VideoPlayer({ src, poster, title = "Now Playing" }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hideTimer = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const showControlsTemporarily = () => {
    setShowControls(true);
    clearTimeout(hideTimer.current);

    if (playing) {
      hideTimer.current = setTimeout(() => {
        setShowControls(false);
        setShowSettings(false);
      }, 3000);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration || 0);
    const handlePlay = () => setPlaying(true);
    const handlePause = () => setPlaying(false);

    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("loadedmetadata", updateDuration);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("loadedmetadata", updateDuration);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  useEffect(() => {
    const handleFullscreen = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreen);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreen);
      clearTimeout(hideTimer.current);
    };
  }, []);

  useEffect(() => {
    if (playing) {
      showControlsTemporarily();
    } else {
      clearTimeout(hideTimer.current);
      setShowControls(true);
    }
  }, [playing]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
      } catch (error) {
        console.error("Video playback failed:", error);
      }
    } else {
      video.pause();
    }
  };

  const handleSeek = (event) => {
    const time = Number(event.target.value);
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolume = (event) => {
    const value = Number(event.target.value);
    setVolume(value);
    setMuted(value === 0);
    videoRef.current.volume = value;
    videoRef.current.muted = value === 0;
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const changeSpeed = (value) => {
    const nextSpeed = Number(value);
    videoRef.current.playbackRate = nextSpeed;
    setSpeed(nextSpeed);
    setShowSettings(false);
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen failed:", error);
    }
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={showControlsTemporarily}
      onMouseLeave={() => {
        if (playing) setShowControls(false);
      }}
      onTouchStart={showControlsTemporarily}
      className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/50"
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onEnded={() => setPlaying(false)}
        className="h-full w-full cursor-pointer object-contain"
      />

      {/* Center Play Button */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-black/65 text-gold shadow-[0_0_35px_rgba(232,184,75,0.2)] backdrop-blur-md transition hover:scale-110 hover:bg-gold hover:text-black sm:h-20 sm:w-20"
        >
          <Play size={30} fill="currentColor" />
        </button>
      )}

      {/* Bottom Controls */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/80 to-transparent px-3 pb-3 pt-16 transition-opacity duration-300 sm:px-5 sm:pb-5 ${
          showControls ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="mb-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="truncate text-xs font-medium text-white/80 sm:text-sm">
              {title}
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-white/60 sm:text-xs">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={handleSeek}
            aria-label="Video progress"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-gold"
            style={{
              background: `linear-gradient(to right, #E8B84B ${progress}%, rgba(255,255,255,0.25) ${progress}%)`,
            }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : "Play"}
              className="text-white transition hover:text-gold"
            >
              {playing ? <Pause size={21} /> : <Play size={21} />}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                className="text-white transition hover:text-gold"
              >
                {muted || volume === 0 ? (
                  <VolumeX size={19} />
                ) : (
                  <Volume2 size={19} />
                )}
              </button>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={handleVolume}
                aria-label="Volume"
                className="hidden h-1 w-20 cursor-pointer accent-gold sm:block"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSettings((value) => !value)}
                aria-label="Playback settings"
                className="flex items-center gap-1.5 text-xs text-white transition hover:text-gold"
              >
                <Settings2 size={18} />
                <span>{speed}x</span>
              </button>

              {showSettings && (
                <div className="absolute bottom-9 right-0 min-w-32 rounded-xl border border-white/10 bg-[#15151b] p-2 shadow-xl">
                  <p className="px-2 pb-2 text-[10px] uppercase tracking-widest text-zinc-500">
                    Playback speed
                  </p>
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((value) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() => changeSpeed(value)}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-xs transition hover:bg-white/10 ${
                        speed === value ? "text-gold" : "text-white/75"
                      }`}
                    >
                      {value}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="text-white transition hover:text-gold"
            >
              {fullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

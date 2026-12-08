import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logo from "../../../public/assets/image/main/logo.png";

import {
  Clapperboard,
  Menu,
  Search,
  X,
  ChevronDown,
  Film,
  Layers3,
  TrendingUp,
  Star,
  ArrowRight,
  Check,
  SlidersHorizontal,
  UserRound,
  Settings,
} from "lucide-react";

import { MOVIES, GENRES } from "../../data/movies.js";
import { useWatchlist } from "../../context/WatchlistContext.jsx";
import SearchOverlay from "./SearchOverlay.jsx";

import { useAuth } from "../../context/AuthContext.jsx";
import { useAlert } from "../../context/AlertContext.jsx";
import { useNavigate } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/explore", label: "Explore" },
  { to: "/watchlist", label: "Watchlist" },
];

function ProfileMenu({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-3 transition hover:border-gold/40 hover:bg-white/[0.08]"
      >
        {user.avatar ? (
          <img
            src={user.avatar}
            alt="Profile"
            className="h-9 w-9 rounded-full border border-gold/40 object-cover"
          />
        ) : (
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gold/10 text-gold">
            <UserRound size={18} />
          </div>
        )}

        <div className="hidden text-left lg:block">
          <p className="max-w-28 truncate text-xs font-semibold text-white">
            {user.name}
          </p>
          <p className="max-w-28 truncate text-[10px] text-zinc-500">
            @{user.username || "MovieNexus_user"}
          </p>
        </div>

        <ChevronDown
          size={14}
          className={`text-zinc-400 transition ${menuOpen ? "rotate-180" : ""}`}
        />
      </button>

      {menuOpen && (
        <>
          <button
            aria-label="Close profile menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setMenuOpen(false)}
          />

          <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#111114] p-2 shadow-2xl shadow-black/50">
            <div className="border-b border-white/10 px-3 py-3">
              <p className="truncate text-sm font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-xs text-zinc-500">{user.email}</p>
            </div>

            <Link
              to="/profile"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-300 transition hover:bg-gold/10 hover:text-gold"
            >
              <UserRound size={17} />
              My Profile
            </Link>

            <Link
              to="/watchlist"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-300 transition hover:bg-gold/10 hover:text-gold"
            >
              <Film size={17} />
              My Watchlist
            </Link>

            <button
              onClick={() => {
                setMenuOpen(false);
                onLogout();
              }}
              className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <Settings size={17} />
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [mobileDiscover, setMobileDiscover] = useState(false);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState([]);

  const { user, logout } = useAuth();
  const { showAlert } = useAlert();
  const navigate = useNavigate();

  const { ids } = useWatchlist();
  const { pathname } = useLocation();

  const genreCounts = GENRES.map((genre) => ({
    name: genre,
    count: MOVIES.filter((m) => m.genres.includes(genre)).length,
  }));

  const handleLogout = () => {
    showAlert({
      type: "warning",
      title: "Sign Out",
      message: "Are you sure you want to sign out of your MovieNexus account?",
      showCancel: true,
      confirmText: "YES, SIGN OUT",
      cancelText: "Cancel",
      onConfirm: () => {
        logout();
        navigate("/auth", { replace: true });
      },
    });
  };

  const toggleGenre = (genre) => {
    setSelected((current) =>
      current.includes(genre)
        ? current.filter((g) => g !== genre)
        : [...current, genre],
    );
  };

  const applyFilters = () => {
    const query = selected.length
      ? `/explore?genres=${encodeURIComponent(selected.join(","))}`
      : "/explore";

    window.location.href = query;
    setDiscoverOpen(false);
    setMobileDiscover(false);
    setSelected([]);
  };

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();

    window.addEventListener("scroll", on, { passive: true });

    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const key = (e) => {
      const tag = document.activeElement?.tagName;

      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
        e.preventDefault();
        setSearching(true);
      }

      if (e.key === "Escape") {
        setDiscoverOpen(false);
        setMobileDiscover(false);
        setOpen(false);
      }
    };

    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDiscoverOpen(false);
    setMobileDiscover(false);
  }, [pathname]);

  const cls = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition ${
      isActive ? "text-gold" : "text-zinc-300 hover:text-white"
    }`;

  const badge = (n) =>
    n > 0 && (
      <span className="ml-1.5 rounded-full bg-crimson px-1.5 py-0.5 text-[11px] font-semibold text-white">
        {n}
      </span>
    );

  const searchBtn = (
    <button
      onClick={() => setSearching(true)}
      aria-label="Search films"
      className="grid h-10 w-10 place-items-center rounded-full text-white transition hover:text-gold"
    >
      <Search size={20} />
    </button>
  );

  const signInLink = (
    <Link
      to="/auth"
      className="rounded-full bg-gold px-5 py-2 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-gold-soft"
    >
      Sign in
    </Link>
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition duration-300 ${
        scrolled || open || discoverOpen
          ? "bg-ink/95 shadow-lg shadow-black/40 backdrop-blur-xl"
          : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <nav
        className="flex h-16 items-center justify-between px-5 sm:px-10"
        aria-label="Main"
      >
        {/* Logo */}

        <Link
          to="/"
          aria-label="MovieNexus Home"
          className="group relative inline-flex items-center gap-3 sm:gap-4 mt-5"
        >
          {/* Logo */}
          <div className="relative flex h-9 items-center sm:h-12">
            <div className="absolute inset-0 rounded-full bg-gold/10 blur-xl opacity-0 transition-all duration-500 group-hover:opacity-100" />

            <img
              src={logo}
              alt="MovieNexus"
              className="relative z-10 h-8 w-auto max-w-[85px] object-contain
              drop-shadow-[0_0_5px_rgba(232,184,75,0.2)]
              transition-all duration-500
              group-hover:scale-105
              group-hover:drop-shadow-[0_0_12px_rgba(232,184,75,0.55)]
              sm:h-11 sm:max-w-[125px]"
            />
          </div>

          {/* Divider */}
          <div className="hidden h-9 w-px bg-gradient-to-b from-transparent via-gold/50 to-transparent transition-all duration-500 group-hover:via-gold sm:block" />
          {/* Brand Name */}
          <div className="relative hidden flex-col justify-center sm:flex">
            <div className="whitespace-nowrap text-[21px] font-semibold tracking-[-0.8px] sm:text-[25px]">
              <span className="text-white transition-colors duration-300 group-hover:text-gold-soft">
                Movie
              </span>
              <span className="bg-gradient-to-r from-gold-soft via-gold to-[#D99A25] bg-clip-text text-transparent">
                Nexus
              </span>
            </div>
          </div>

          {/* Bottom glow line */}
          <span className="absolute -bottom-2 left-0 h-px w-0 bg-gradient-to-r from-gold/0 via-gold to-gold/0 transition-all duration-500 group-hover:w-full" />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {LINKS.slice(0, 2).map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={cls}>
              {l.label}
            </NavLink>
          ))}

          {/* Discover trigger and mega menu */}
          <div
            className="relative h-16 flex items-center"
            onMouseEnter={() => setDiscoverOpen(true)}
            onMouseLeave={() => setDiscoverOpen(false)}
          >
            <button
              onClick={() => setDiscoverOpen((v) => !v)}
              onFocus={() => setDiscoverOpen(true)}
              aria-expanded={discoverOpen}
              aria-haspopup="true"
              className={`flex items-center gap-1.5 text-sm font-medium transition ${
                discoverOpen ? "text-gold" : "text-zinc-300 hover:text-white"
              }`}
            >
              Discover
              <ChevronDown
                size={15}
                className={`transition-transform duration-300 ${
                  discoverOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {discoverOpen && (
              <div
                className="fixed left-90 right-5 top-16 z-[60] mx-auto w-auto max-w-[1050px] overflow-hidden rounded-2xl border border-white/10 bg-[#111114]/[98%] shadow-2xl shadow-black/70 animate-rise"
                onMouseEnter={() => setDiscoverOpen(true)}
                onMouseLeave={() => setDiscoverOpen(false)}
              >
                <div className="flex flex-col">
                  {/* Genre selection */}
                  <div className="w-full p-6 sm:p-7">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
                          Explore collection
                        </span>
                        <h3 className="mt-1 font-display text-2xl font-bold text-white">
                          Browse by Genre
                        </h3>
                      </div>

                      <SlidersHorizontal className="text-gold" size={22} />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {genreCounts.map((g) => {
                        const active = selected.includes(g.name);

                        return (
                          <button
                            key={g.name}
                            onClick={() => toggleGenre(g.name)}
                            className={`flex items-center justify-between rounded-lg border px-3 py-3 text-left text-xs transition ${
                              active
                                ? "border-gold/60 bg-gold/10 text-gold"
                                : "border-white/5 bg-white/[0.025] text-zinc-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                            }`}
                          >
                            <span>{g.name}</span>
                            {active ? (
                              <Check size={14} />
                            ) : (
                              <span className="text-zinc-600">{g.count}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                      <div className="text-xs text-zinc-400">
                        {selected.length} genres selected
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setSelected([])}
                          className="text-xs text-zinc-400 transition hover:text-white"
                        >
                          Clear all
                        </button>

                        <button
                          onClick={applyFilters}
                          className="flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-black transition hover:bg-gold-soft"
                        >
                          Apply filters
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  {/* Collections */}
                  <div className="w-full border-t border-white/10 bg-white/[0.025] px-6 py-5 sm:px-7">
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">
                            Curated for you
                          </span>

                          <h3 className="mt-1 font-display text-xl font-bold text-white">
                            Collections
                          </h3>
                        </div>

                        <Link
                          to="/explore"
                          className="flex items-center gap-2 text-xs font-semibold text-gold transition hover:text-white"
                        >
                          Explore all movies
                          <ArrowRight size={15} />
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <Link
                          to="/explore?sort=popularity"
                          className="group flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-4 transition hover:border-gold/40 hover:bg-gold/5"
                        >
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gold/10">
                            <TrendingUp className="text-gold" size={21} />
                          </div>

                          <div>
                            <div className="text-sm font-semibold text-white">
                              Trending
                            </div>
                            <div className="mt-1 text-[11px] text-zinc-500">
                              What's popular right now
                            </div>
                          </div>

                          <ArrowRight
                            size={15}
                            className="ml-auto text-zinc-600 transition group-hover:translate-x-1 group-hover:text-gold"
                          />
                        </Link>

                        <Link
                          to="/explore?sort=rating"
                          className="group flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-4 transition hover:border-gold/40 hover:bg-gold/5"
                        >
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gold/10">
                            <Star className="text-gold" size={21} />
                          </div>

                          <div>
                            <div className="text-sm font-semibold text-white">
                              Top Rated
                            </div>
                            <div className="mt-1 text-[11px] text-zinc-500">
                              Audience favorites
                            </div>
                          </div>

                          <ArrowRight
                            size={15}
                            className="ml-auto text-zinc-600 transition group-hover:translate-x-1 group-hover:text-gold"
                          />
                        </Link>

                        <Link
                          to="/genres"
                          className="group flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-4 transition hover:border-gold/40 hover:bg-gold/5"
                        >
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gold/10">
                            <Layers3 className="text-gold" size={21} />
                          </div>

                          <div>
                            <div className="text-sm font-semibold text-white">
                              All Genres
                            </div>
                            <div className="mt-1 text-[11px] text-zinc-500">
                              Discover every category
                            </div>
                          </div>

                          <ArrowRight
                            size={15}
                            className="ml-auto text-zinc-600 transition group-hover:translate-x-1 group-hover:text-gold"
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <NavLink to="/watchlist" className={cls}>
            Watchlist
            {badge(ids.length)}
          </NavLink>

          {searchBtn}

          {user ? (
            <ProfileMenu user={user} onLogout={handleLogout} />
          ) : (
            signInLink
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-1 md:hidden">
          {user ? (
            <button
              onClick={handleLogout}
              className="rounded-full bg-gold px-3.5 py-1.5 text-xs font-semibold text-black"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/auth"
              className="rounded-full bg-gold px-3.5 py-1.5 text-xs font-semibold text-black"
            >
              Sign in
            </Link>
          )}
          {searchBtn}

          <button
            className="grid h-10 w-10 place-items-center rounded-full text-white"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-white/10 bg-ink px-5 pb-6 pt-3 md:hidden">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-3 text-base ${
                  isActive ? "bg-white/5 text-gold" : "text-zinc-200"
                }`
              }
            >
              {l.label}
              {l.to === "/watchlist" && badge(ids.length)}
            </NavLink>
          ))}

          <button
            onClick={() => setMobileDiscover((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-base text-zinc-200"
          >
            Discover
            <ChevronDown
              size={17}
              className={`transition ${mobileDiscover ? "rotate-180" : ""}`}
            />
          </button>

          {mobileDiscover && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-gold">
                Select genres
              </p>

              <div className="grid grid-cols-2 gap-2">
                {genreCounts.map((g) => {
                  const active = selected.includes(g.name);

                  return (
                    <button
                      key={g.name}
                      onClick={() => toggleGenre(g.name)}
                      className={`flex items-center justify-between rounded-lg border p-3 text-xs ${
                        active
                          ? "border-gold/50 bg-gold/10 text-gold"
                          : "border-white/10 text-zinc-300"
                      }`}
                    >
                      {g.name}
                      {active && <Check size={14} />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setSelected([])}
                  className="flex-1 rounded-full border border-white/15 py-3 text-xs text-white"
                >
                  Clear
                </button>

                <button
                  onClick={applyFilters}
                  className="flex-1 rounded-full bg-gold py-3 text-xs font-bold text-black"
                >
                  Apply filters
                </button>
              </div>

              <Link
                to="/genres"
                className="mt-4 block text-center text-xs text-gold"
              >
                View all genres
              </Link>
            </div>
          )}
        </div>
      )}

      {searching && <SearchOverlay onClose={() => setSearching(false)} />}
    </header>
  );
}

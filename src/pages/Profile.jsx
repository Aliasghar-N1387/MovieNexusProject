import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useWatchlist } from "../context/WatchlistContext.jsx";
import usePageTitle from "../hooks/usePageTitle.js";
import CursorTrail from "../components/auth/CursorTrail.jsx";
import { useModal } from "../components/modal/ModalContext.jsx";
import EditProfileForm from "../components/profile/EditProfileForm.jsx";

import {
  UserRound,
  Bookmark,
  CalendarDays,
  Film,
  ArrowUpRight,
  Clapperboard,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Mail,
} from "lucide-react";

export default function Profile() {
  usePageTitle("My Profile");

  const { user } = useAuth();
  const { openModal } = useModal();

  const handleEditProfile = () => {
    openModal({
      title: "Edit Your Profile",
      size: "lg",
      closeOnBackdrop: false,
      content: <EditProfileForm />,
    });
  };
  const { ids } = useWatchlist();

  const joinedDate = useMemo(() => {
    if (!user?.createdAt) return "MovieNexus Member";

    return new Date(user.createdAt).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [user?.createdAt]);

  if (!user) return null;

  const stats = [
    {
      label: "SAVED MOVIES",
      value: ids.length,
      icon: Bookmark,
      description: "Movies in your watchlist",
      accent: "text-gold",
      bg: "bg-gold/10",
    },
    {
      label: "MEMBER SINCE",
      value: joinedDate,
      icon: CalendarDays,
      description: "Your MovieNexus journey",
      accent: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      label: "MEMBERSHIP",
      value: "Movie Lover",
      icon: Clapperboard,
      description: "Your cinema identity",
      accent: "text-amber-300",
      bg: "bg-amber-400/10",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink pb-24">
      {/* CINEMATIC BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 overflow-hidden bg-ink">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(190,30,45,0.12),transparent_55%)]" />

          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-ink" />
        </div>
      </div>

      {/* CURSOR SMOKE EFFECT */}
      <CursorTrail />
      {/* CINEMATIC BACKGROUND */}

      {/* PROFILE HERO */}
      <section className="relative z-10 border-b border-white/[0.06]">
        {/* Smoky atmosphere */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-red-800/20 blur-[110px]" />

          <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-amber-500/[0.08] blur-[120px]" />

          <div className="absolute bottom-0 left-1/2 h-48 w-3/4 -translate-x-1/2 rounded-full bg-red-950/20 blur-[100px]" />

          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-ink/90" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-28 sm:px-10 sm:pt-36 lg:pb-16">
          {/* Breadcrumb */}
          <div className="mb-12 flex items-center gap-2 text-xs text-zinc-500">
            <Link to="/" className="transition hover:text-gold">
              Home
            </Link>
            <ChevronRight size={13} />
            <span className="text-gold">My Profile</span>
          </div>

          <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-end">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-gold/40 via-red-500/20 to-transparent blur-xl" />

              <div className="relative grid h-32 w-32 place-items-center overflow-hidden rounded-full border-2 border-gold/60 bg-zinc-900 shadow-2xl shadow-black/60 sm:h-40 sm:w-40">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={65}
                    strokeWidth={1.2}
                    className="text-gold"
                  />
                )}
              </div>

              <div className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-gold text-black">
                <Sparkles size={15} />
              </div>
            </div>

            {/* User details */}
            <div className="min-w-0 flex-1 text-center sm:pb-2 sm:text-left">
              <div className="mb-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-gold">
                  MovieNexus Member
                </span>

                <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                  <ShieldCheck size={13} className="text-emerald-500" />
                  Account
                </span>
              </div>

              <h1 className="break-words font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {user.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm text-zinc-400 sm:justify-start">
                <Mail size={15} className="text-gold/70" />
                <span className="break-all">{user.email}</span>
              </div>

              <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-500">
                Your personal cinema space. Discover, save and organize the
                movies that make every moment unforgettable.
              </p>
            </div>

            {/* Profile action */}

            {/* Profile Actions */}
            <div className="flex flex-col gap-3 sm:pb-2">
              <button
                type="button"
                onClick={handleEditProfile}
                className="flex items-center justify-center gap-3 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-black transition duration-300 hover:bg-amber-300"
              >
                <UserRound size={17} />
                Edit Profile
              </button>

              <Link
                to="/watchlist"
                className="group flex items-center justify-center gap-3 rounded-xl border border-gold/30 bg-gold/10 px-5 py-3 text-sm font-semibold text-gold backdrop-blur-xl transition duration-300 hover:border-gold hover:bg-gold hover:text-black"
              >
                My Watchlist
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PROFILE CONTENT */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pt-12 sm:px-10">
        {/* Section heading */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px w-8 bg-gold" />
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
              Your cinema journey
            </span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Account Overview
              </h2>
              <p className="mt-2 text-sm text-zinc-500">
                A snapshot of your MovieNexus activity.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <Sparkles size={14} className="text-gold" />
              Personal Dashboard
            </div>
          </div>
        </div>
        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.035] p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-gold/30 hover:bg-white/[0.06]"
              >
                <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/[0.05] blur-3xl transition group-hover:bg-gold/10" />

                <div className="relative flex items-start justify-between">
                  <div
                    className={`grid h-12 w-12 place-items-center rounded-xl ${stat.bg}`}
                  >
                    <Icon size={22} className={stat.accent} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="text-zinc-700 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold"
                  />
                </div>

                <div className="relative mt-7">
                  <p className="text-[10px] font-bold tracking-[0.22em] text-zinc-500">
                    {stat.label}
                  </p>

                  <h3 className="mt-2 break-words text-2xl font-bold text-white">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-zinc-500">
                    {stat.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        {/* WATCHLIST FEATURE */}
        <div className="relative mt-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-zinc-900/90 via-zinc-950 to-black p-6 sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-red-700/15 blur-[100px]" />

          <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
            <div className="flex items-start gap-5">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-gold/20 bg-gold/10">
                <Film size={27} className="text-gold" />
              </div>

              <div>
                <p className="mb-2 text-[10px] font-bold tracking-[0.25em] text-gold">
                  YOUR COLLECTION
                </p>

                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Your Movie Watchlist
                </h3>

                <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
                  Keep track of all the movies you want to watch. Your next
                  favorite film might be waiting here.
                </p>

                <p className="mt-4 text-sm font-medium text-zinc-300">
                  <span className="text-gold">{ids.length}</span> movies saved
                </p>
              </div>
            </div>

            <Link
              to="/watchlist"
              className="group flex shrink-0 items-center justify-center gap-3 rounded-xl bg-gold px-6 py-3.5 text-sm font-bold text-black transition duration-300 hover:bg-amber-300"
            >
              Explore Watchlist
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
        {/* Footer decoration */}
        <div className="mt-12 flex items-center justify-center gap-3 opacity-40">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold" />
          <Clapperboard size={17} className="text-gold" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold" />
        </div>
      </section>
    </main>
  );
}

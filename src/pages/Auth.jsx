import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Clapperboard,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import usePageTitle from "../hooks/usePageTitle.js";
import {
  AuthFeatures,
  AuthTrending,
  PosterMarquee,
} from "../components/auth/AuthExtras.jsx";
import { useToast } from "../context/ToastContext.jsx";
import CursorTrail from "../components/auth/CursorTrail.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { registerLocalUser, loginLocalUser } from "../services/localAuth.js";

const VIDEO_SRC = "/assets/video/trailer/auth-cinematic-reel.mp4"; // keep your working path
const POSTER_SRC = "/assets/image/suggest-movie/The_odyssey_poster.avif";
const REMEMBER_KEY = "movienexus:remembered-email"; // stores the email only, never a password
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { name: "", email: "", password: "", confirm: "", terms: false };
const STRENGTH_COLOR = [
  "",
  "bg-crimson",
  "bg-orange-400",
  "bg-gold",
  "bg-emerald-400",
];

const readRemembered = () => {
  try {
    return localStorage.getItem(REMEMBER_KEY) || "";
  } catch {
    return "";
  }
};
const strengthOf = (p) => {
  const score = [
    p.length >= 8,
    /[a-z]/.test(p) && /[A-Z]/.test(p),
    /\d/.test(p),
    /[^A-Za-z0-9]/.test(p),
  ].filter(Boolean).length;
  return {
    score,
    label: p ? ["Too weak", "Weak", "Fair", "Good", "Strong"][score] : "",
  };
};
const validate = (mode, f) => {
  const e = {};
  if (mode === "register" && f.name.trim().length < 2)
    e.name = "Enter your full name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (mode === "login") {
    if (!f.password) e.password = "Enter your password.";
  } else {
    if (f.password.length < 8) e.password = "Use at least 8 characters.";
    if (f.confirm !== f.password) e.confirm = "Passwords don't match.";
    if (!f.terms) e.terms = "Accept the terms to continue.";
  }
  return e;
};

function Field({ id, label, icon: Icon, error, right, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[13px] text-zinc-300">
        {label}
      </label>
      <div className="relative">
        <Icon
          aria-hidden
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
        />
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`w-full rounded-xl border bg-white/[0.04] py-2.5 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:bg-white/[0.07] ${error ? "border-rose-400/70" : "border-white/10 focus:border-gold/60"}`}
          {...props}
        />
        {right}
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-1 text-[11px] text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

function CinemaBackdrop() {
  const [failed, setFailed] = useState(false);
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const still = failed || reduced;
  return (
    <div aria-hidden="true" className="fixed inset-0 overflow-hidden bg-ink">
      {still ? (
        <img src={POSTER_SRC} alt="" className="h-full w-full object-cover" />
      ) : (
        <video
          className="h-full w-full object-cover [filter:saturate(1.1)_contrast(1.08)]"
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          onError={() => setFailed(true)}
        />
      )}
      {/* Black overlay: bg-black/55 is the main dial. Use /45 for brighter, /65 for darker. */}
      <div className="absolute inset-0 bg-black/55" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.1)_0%,rgba(0,0,0,0.75)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/70" />
      <CursorTrail />
    </div>
  );
}

export default function Auth() {
  usePageTitle("Sign in");
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    email: readRemembered(),
  }));
  const [remember, setRemember] = useState(() => !!readRemembered());
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const isLogin = mode === "login";
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const { showToast } = useToast();

  const strength = useMemo(() => strengthOf(form.password), [form.password]);

  const change = (e) => {
    const { name, type, checked, value } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
    setNotice(null);
  };
  const switchMode = (m) => {
    if (m === mode) return;
    setMode(m);
    setErrors({});
    setNotice(null);
    setShow(false);
    setForm((f) => ({ ...EMPTY, email: f.email }));
  };
  const submit = async (e) => {
    e.preventDefault();

    const found = validate(mode, form);
    setErrors(found);

    if (Object.keys(found).length) {
      showToast({
        type: "error",
        title: "VALIDATION ERROR",
        message: "Please check the highlighted fields and try again.",
      });
      return;
    }

    setLoading(true);
    setNotice(null);

    try {
      const account = isLogin
        ? await loginLocalUser({
            email: form.email,
            password: form.password,
          })
        : await registerLocalUser({
            name: form.name,
            email: form.email,
            password: form.password,
          });

      setUser(account);

      showToast({
        type: "success",
        title: isLogin ? "Welcome BACK" : "Account Created",
        message: isLogin
          ? "You have successfully signed in to MovieNexus."
          : "Your MovieNexus account has been created successfully.",
      });

      if (isLogin && remember) {
        localStorage.setItem(REMEMBER_KEY, form.email.trim());
      } else if (isLogin) {
        localStorage.removeItem(REMEMBER_KEY);
      }

      setForm({ ...EMPTY, email: form.email });

      navigate("/", { replace: true });
    } catch (error) {
      showToast({
        type: "error",
        title: isLogin ? "LOGIN FAILED" : "REGISTRATION FAILED",
        message: error.message || "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggle = (
    <button
      type="button"
      onClick={() => setShow((s) => !s)}
      aria-label={show ? "Hide password" : "Show password"}
      aria-pressed={show}
      className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 transition hover:text-gold"
    >
      {show ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  return (
    <main className="relative min-h-dvh overflow-x-hidden">
      <CinemaBackdrop />
      <div className="relative z-10 flex min-h-dvh flex-col items-center px-4 py-5">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-3xl font-extrabold text-white"
        >
          <Clapperboard className="text-crimson" size={24} />
          <span>
            Movie<span className="text-gold">Nexus</span>
          </span>
        </Link>

        <div className="my-auto grid w-full max-w-7xl items-center gap-8 py-4 xl:grid-cols-[1fr_32rem_1fr]">
          <AuthFeatures />
          <section
            aria-labelledby="auth-title"
            className="mx-auto w-full max-w-lg animate-rise rounded-3xl border border-white/10 bg-ink-surface/90 p-6 shadow-2xl shadow-black/70 backdrop-blur-md sm:p-9"
          >
            <h1
              id="auth-title"
              className="font-display text-3xl font-bold text-white"
            >
              {isLogin ? "Welcome back" : "Join MovieNexus"}
            </h1>
            <p className="mt-1 min-h-[2.5rem] text-sm leading-5 text-zinc-400">
              {isLogin
                ? "Sign in to pick up your watchlist."
                : "Create an account to build your watchlist."}
            </p>

            <div
              role="tablist"
              aria-label="Account"
              className="relative mt-2 grid grid-cols-2 rounded-xl bg-black/40 p-1"
            >
              <span
                aria-hidden
                className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-gold transition-transform duration-300 ${isLogin ? "" : "translate-x-full"}`}
              />
              {[
                ["login", "Sign in"],
                ["register", "Register"],
              ].map(([m, l]) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={`relative z-10 rounded-lg py-2 text-sm font-semibold transition-colors ${mode === m ? "text-black" : "text-zinc-400 hover:text-white"}`}
                >
                  {l}
                </button>
              ))}
            </div>

            <form
              key={mode}
              onSubmit={submit}
              noValidate
              className="mt-4 animate-rise space-y-4"
            >
              {!isLogin && (
                <Field
                  id="name"
                  name="name"
                  label="Full name"
                  icon={User}
                  value={form.name}
                  onChange={change}
                  autoComplete="name"
                  placeholder="Your full name"
                  error={errors.name}
                />
              )}
              <Field
                id="email"
                name="email"
                type="email"
                label="Email address"
                icon={Mail}
                value={form.email}
                onChange={change}
                autoComplete="email"
                placeholder="name@example.com"
                error={errors.email}
              />

              {isLogin ? (
                <Field
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  label="Password"
                  icon={Lock}
                  value={form.password}
                  onChange={change}
                  autoComplete="current-password"
                  placeholder="Your password"
                  error={errors.password}
                  right={toggle}
                />
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field
                      id="password"
                      name="password"
                      type={show ? "text" : "password"}
                      label="Password"
                      icon={Lock}
                      value={form.password}
                      onChange={change}
                      autoComplete="new-password"
                      placeholder="8+ characters"
                      error={errors.password}
                      right={toggle}
                    />
                    <Field
                      id="confirm"
                      name="confirm"
                      type={show ? "text" : "password"}
                      label="Confirm password"
                      icon={Lock}
                      value={form.confirm}
                      onChange={change}
                      autoComplete="new-password"
                      placeholder="Repeat it"
                      error={errors.confirm}
                    />
                  </div>
                  <div aria-live="polite" className="flex items-center gap-3">
                    <div className="flex flex-1 gap-1.5">
                      {[1, 2, 3, 4].map((i) => (
                        <span
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors ${strength.score >= i ? STRENGTH_COLOR[strength.score] : "bg-white/10"}`}
                        />
                      ))}
                    </div>
                    <span className="w-16 text-right text-[11px] text-zinc-400">
                      {strength.label}
                    </span>
                  </div>
                  <div>
                    <label className="flex items-start gap-2.5 text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        name="terms"
                        checked={form.terms}
                        onChange={change}
                        aria-invalid={!!errors.terms}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#E8B84B]"
                      />
                      I agree to the Terms of Service and Privacy Policy.
                    </label>
                    {errors.terms && (
                      <p className="mt-1 text-[11px] text-rose-400">
                        {errors.terms}
                      </p>
                    )}
                  </div>
                </>
              )}

              {isLogin && (
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-zinc-300">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 accent-[#E8B84B]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice({
                        type: "info",
                        text: "Password recovery will work once a backend is connected.",
                      })
                    }
                    className="text-gold transition hover:text-gold-soft"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3.5 text-sm font-bold text-black transition hover:-translate-y-0.5 hover:bg-gold-soft active:translate-y-0 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    {isLogin ? "Signing in…" : "Creating account…"}
                  </>
                ) : (
                  <>
                    {isLogin ? "Sign in" : "Create account"}
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>
          </section>
          <AuthTrending />
        </div>

        <PosterMarquee />
        <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-zinc-500">
          <button
            type="button"
            onClick={() =>
              setNotice({
                type: "info",
                text: "The Terms of Service will be published with the final site.",
              })
            }
            className="transition hover:text-gold"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() =>
              setNotice({
                type: "info",
                text: "The Privacy Policy will be published with the final site.",
              })
            }
            className="transition hover:text-gold"
          >
            Privacy
          </button>
          <Link to="/" className="transition hover:text-gold">
            Back to home
          </Link>
        </footer>
      </div>
    </main>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkle,
  Store,
  Utensils,
} from "@/components/icons";

type SignInRole = "foodie" | "restaurant" | "admin";
type SignUpRole = "foodie" | "restaurant";

const destinations: Record<SignInRole, string> = {
  foodie: "/deals",
  restaurant: "/restaurant",
  admin: "/admin",
};

const inputClass =
  "h-12 w-full rounded-2xl border-2 border-ink/15 bg-cream pl-11 pr-4 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50";

const labelClass = "mb-1.5 block text-xs font-extrabold text-ink";

export function SignInForm() {
  const router = useRouter();
  const [role, setRole] = useState<SignInRole>("foodie");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [pending, setPending] = useState<"form" | "demo" | null>(null);

  const go = (kind: "form" | "demo") => {
    setError(null);
    setPending(kind);
    window.setTimeout(() => router.push(destinations[role]), 700);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim() === "" || password === "") {
      setError("Enter your email and password to sign in.");
      return;
    }
    if (!email.includes("@") && !/^03\d{9}$/.test(email.trim())) {
      setError("That doesn’t look like an email or a Pakistani mobile number.");
      return;
    }
    if (password.length < 6) {
      setError("Your password needs at least 6 characters.");
      return;
    }
    go("form");
  };

  const roles: { id: SignInRole; label: string; icon: typeof Utensils }[] = [
    { id: "foodie", label: "Foodie", icon: Utensils },
    { id: "restaurant", label: "Restaurant", icon: Store },
    { id: "admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <div className="rounded-[2rem] border-2 border-ink bg-paper p-6 shadow-pop sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-leaf">Welcome back</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Sign in to{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              Bachat Bites.
            </span>
          </h1>
        </div>
        <span className="rounded-full border-2 border-ink bg-saffron px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink">
          Demo
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Pick the workspace you’re signing in to. No password is stored while
        we’re in preview — any valid-looking details will do.
      </p>

      {/* Role selector */}
      <div
        role="group"
        aria-label="Sign in as"
        className="mt-6 grid grid-cols-3 gap-2"
      >
        {roles.map((item) => {
          const Icon = item.icon;
          const active = role === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setRole(item.id)}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-xs font-extrabold transition-all sm:flex-row sm:justify-center sm:gap-2 ${
                active
                  ? "border-ink bg-ink text-cream shadow-pop-sm"
                  : "border-ink/15 bg-cream text-ink hover:border-ink"
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="signin-email" className={labelClass}>
            Email or mobile number
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft" />
            <input
              id="signin-email"
              name="email"
              type="text"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ayesha@example.com or 03001234567"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="signin-password" className={labelClass}>
              Password
            </label>
            <button
              type="button"
              onClick={() => setHint((value) => !value)}
              className="mb-1.5 text-xs font-bold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft" />
            <input
              id="signin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4.5 w-4.5" />
              ) : (
                <Eye className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
          {hint && (
            <p className="animate-rise mt-2 rounded-xl border-2 border-ink/10 bg-leaf-tint px-3 py-2 text-xs font-semibold leading-relaxed text-leaf-deep">
              Password resets will be emailed once real accounts go live. For
              now, just pick a demo workspace below.
            </p>
          )}
        </div>

        <label className="flex w-fit cursor-pointer items-center gap-2.5 text-xs font-bold text-ink-soft">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="h-4.5 w-4.5 accent-[#1b6b4a]"
          />
          Keep me signed in on this device
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl border-2 border-ink bg-chili-soft px-3.5 py-2.5 text-xs font-bold leading-relaxed text-ink"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending !== null}
          className="group inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-base font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-wait disabled:opacity-70"
        >
          {pending === "form" ? (
            "Signing in…"
          ) : (
            <>
              Sign in as {roles.find((item) => item.id === role)?.label}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-0.5 flex-1 bg-ink/10" />
        <span className="text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
          or skip the form
        </span>
        <span className="h-0.5 flex-1 bg-ink/10" />
      </div>

      <button
        type="button"
        onClick={() => go("demo")}
        disabled={pending !== null}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-saffron disabled:cursor-wait disabled:opacity-70"
      >
        {pending === "demo"
          ? "Opening demo workspace…"
          : `Skip sign-in — explore the ${roles.find((item) => item.id === role)?.label} demo`}
      </button>

      <p className="mt-6 border-t-2 border-dashed border-ink/10 pt-5 text-center text-sm font-semibold text-ink-soft">
        New to Bachat Bites?{" "}
        <Link
          href="/signup"
          className="font-display font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

function strengthOf(password: string) {
  if (password.length === 0) return { score: 0, label: "—" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/\d/.test(password) && /[a-zA-Z]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (score <= 0) return { score: 1, label: "Weak" };
  return {
    score,
    label: score === 1 ? "Weak" : score === 2 ? "Good" : "Strong",
  };
}

export function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<SignUpRole>("foodie");
  const [name, setName] = useState("");
  const [kitchen, setKitchen] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const strength = strengthOf(password);

  const go = () => {
    setError(null);
    setPending(true);
    window.setTimeout(
      () => router.push(role === "restaurant" ? "/restaurant" : "/deals"),
      800,
    );
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Tell us your name so the kitchen knows who’s coming.");
      return;
    }
    if (role === "restaurant" && kitchen.trim().length < 2) {
      setError("Add your kitchen or restaurant name to continue as a partner.");
      return;
    }
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (!/^3\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Enter a valid Pakistani mobile number after +92 (e.g. 300 1234567).");
      return;
    }
    if (password.length < 8) {
      setError("Your password needs at least 8 characters.");
      return;
    }
    if (!agree) {
      setError("Please accept the terms to create your account.");
      return;
    }
    go();
  };

  const roleOptions: { id: SignUpRole; label: string; body: string; icon: typeof Utensils }[] = [
    {
      id: "foodie",
      label: "I’m a foodie",
      body: "Rescue boxes near you",
      icon: Utensils,
    },
    {
      id: "restaurant",
      label: "I’m a kitchen",
      body: "Sell today’s surplus",
      icon: Store,
    },
  ];

  return (
    <div className="rounded-[2rem] border-2 border-ink bg-paper p-6 shadow-pop sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-leaf">Join the rescue</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Create your{" "}
            <span className="font-serif text-[1.08em] font-medium italic text-leaf">
              account.
            </span>
          </h1>
        </div>
        <span className="rounded-full border-2 border-ink bg-saffron px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink">
          Demo
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        One account to rescue food, or list surplus from your kitchen. Takes
        less than a minute — no payment details needed.
      </p>

      {/* Role selector */}
      <div
        role="group"
        aria-label="Account type"
        className="mt-6 grid gap-2.5 sm:grid-cols-2"
      >
        {roleOptions.map((item) => {
          const Icon = item.icon;
          const active = role === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setRole(item.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                active
                  ? "border-ink bg-ink text-cream shadow-pop-sm"
                  : "border-ink/15 bg-cream text-ink hover:border-ink"
              }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink ${
                  active ? "bg-saffron text-ink" : "bg-paper text-ink"
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-sm font-extrabold">
                  {item.label}
                </span>
                <span
                  className={`block text-[0.7rem] font-semibold ${
                    active ? "text-cream/60" : "text-ink-soft"
                  }`}
                >
                  {item.body}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="signup-name" className={labelClass}>
              Full name
            </label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={role === "restaurant" ? "Usman Tariq" : "Ayesha Khan"}
              className={`${inputClass} pl-4`}
            />
          </div>
          <div>
            <label htmlFor="signup-email" className={labelClass}>
              Email address
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={`${inputClass} pl-4`}
            />
          </div>
        </div>

        {role === "restaurant" && (
          <div className="animate-rise">
            <label htmlFor="signup-kitchen" className={labelClass}>
              Kitchen or restaurant name
            </label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft" />
              <input
                id="signup-kitchen"
                name="kitchen"
                type="text"
                autoComplete="organization"
                value={kitchen}
                onChange={(event) => setKitchen(event.target.value)}
                placeholder="e.g. Biryani Bazaar, Bahadurabad"
                className={inputClass}
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="signup-phone" className={labelClass}>
              Mobile number
            </label>
            <div className="flex">
              <span className="inline-flex h-12 items-center rounded-l-2xl border-2 border-r-0 border-ink/15 bg-cream-deep px-3 text-sm font-extrabold text-ink">
                +92
              </span>
              <div className="relative flex-1">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-ink-soft sm:block" />
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="300 1234567"
                  className={`${inputClass} rounded-l-none pl-4 sm:pl-10`}
                />
              </div>
            </div>
          </div>
          <div>
            <span className={labelClass}>City</span>
            <div className="flex h-12 items-center gap-2 rounded-2xl border-2 border-ink bg-leaf-tint px-4 text-sm font-extrabold text-leaf-deep">
              <MapPin className="h-4.5 w-4.5 shrink-0" />
              Karachi
              <span className="ml-auto rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-[0.1em] text-ink">
                Only city
              </span>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="signup-password" className={labelClass}>
            Create a password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft" />
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4.5 w-4.5" />
              ) : (
                <Eye className="h-4.5 w-4.5" />
              )}
            </button>
          </div>
          {password.length > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-1.5 flex-1 rounded-full ${
                      step <= strength.score
                        ? strength.score === 1
                          ? "bg-chili"
                          : strength.score === 2
                            ? "bg-saffron"
                            : "bg-leaf"
                        : "bg-ink/10"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-ink-soft">
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold leading-relaxed text-ink-soft">
          <input
            type="checkbox"
            checked={agree}
            onChange={(event) => setAgree(event.target.checked)}
            className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-[#1b6b4a]"
          />
          <span>
            I agree to the{" "}
            <span className="font-extrabold text-ink underline decoration-saffron decoration-2 underline-offset-2">
              Terms of Service
            </span>{" "}
            and{" "}
            <span className="font-extrabold text-ink underline decoration-saffron decoration-2 underline-offset-2">
              Privacy Policy
            </span>
            , and to receive pickup updates on WhatsApp or SMS.
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl border-2 border-ink bg-chili-soft px-3.5 py-2.5 text-xs font-bold leading-relaxed text-ink"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="group inline-flex h-13 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-base font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? (
            "Creating your account…"
          ) : (
            <>
              {role === "restaurant" ? "Create partner account" : "Create my account"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 flex items-start gap-2 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-3.5 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
        <Sparkle className="mt-0.5 h-4 w-4 shrink-0" />
        This is a front-end preview — nothing is sent or stored. Real accounts
        with MongoDB-backed sign-in land in the next milestone.
      </p>

      <p className="mt-5 border-t-2 border-dashed border-ink/10 pt-5 text-center text-sm font-semibold text-ink-soft">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-display font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-4 transition-colors hover:text-ink"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

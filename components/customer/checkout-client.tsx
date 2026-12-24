"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bag,
  Check,
  Clock,
  Lock,
  MapPin,
  Phone,
  Receipt,
  ShieldCheck,
  Sparkle,
  Store,
  Tag,
  Wallet,
} from "@/components/icons";
import { formatRs } from "@/lib/data";
import type {
  OrderPaymentMethod,
  ReservationReceipt,
} from "@/lib/orders";

export type CheckoutProfile = {
  name: string;
  email?: string;
  phone?: string;
  area?: string;
};

type Step = 0 | 1 | 2;

const steps: { title: string; short: string }[] = [
  { title: "Pickup & contact", short: "Details" },
  { title: "Payment", short: "Payment" },
  { title: "Review & confirm", short: "Review" },
];

const inputClass =
  "h-12 w-full rounded-2xl border-2 border-ink/15 bg-cream px-4 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50";
const labelClass = "mb-1.5 block text-xs font-extrabold text-ink";

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `chk-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function normalizePhone(value: string) {
  let digits = digitsOnly(value);
  if (digits.startsWith("92") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.startsWith("3") && digits.length === 10) {
    digits = `0${digits}`;
  }
  return digits;
}

function formatPhoneDisplay(value: string | undefined) {
  const digits = value ? normalizePhone(value) : "";
  if (/^03\d{9}$/.test(digits)) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`;
  }
  return value ?? "";
}

function formatCardNumber(value: string) {
  const digits = digitsOnly(value).slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function cardBrand(number: string) {
  const digits = digitsOnly(number);
  if (/^4/.test(digits)) return "Visa";
  if (/^5[1-5]/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  if (/^6/.test(digits)) return "UnionPay";
  return "Card";
}

export function CheckoutClient({ profile }: { profile: CheckoutProfile }) {
  const router = useRouter();
  const {
    lines,
    count,
    subtotal,
    originalTotal,
    savings,
    setQty,
    remove,
    clear,
  } = useCart();

  const [step, setStep] = useState<Step>(0);
  const [phone, setPhone] = useState(() => formatPhoneDisplay(profile.phone));
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState<OrderPaymentMethod>("pay_at_pickup");
  const [cardName, setCardName] = useState(profile.name);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [walletProvider, setWalletProvider] = useState<"JazzCash" | "EasyPaisa">(
    "JazzCash",
  );
  const [walletPhone, setWalletPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [receipt, setReceipt] = useState<ReservationReceipt | null>(null);
  const attemptRef = useRef<{ signature: string; key: string } | null>(null);

  const signature = lines
    .map(({ deal, qty }) => `${deal.id}:${qty}`)
    .join("|");

  const uniqueRestaurants = useMemo(() => {
    const seen = new Map<string, { name: string; area: string; pickups: Set<string> }>();
    for (const { deal } of lines) {
      const key = `${deal.restaurant}|${deal.area}`;
      const existing = seen.get(key);
      if (existing) {
        existing.pickups.add(deal.pickup);
      } else {
        seen.set(key, {
          name: deal.restaurant,
          area: deal.area,
          pickups: new Set([deal.pickup]),
        });
      }
    }
    return Array.from(seen.values());
  }, [lines]);

  const paymentLabel =
    payment === "pay_at_pickup"
      ? "Pay at pickup"
      : payment === "card"
        ? "Card (demo)"
        : `${walletProvider} (demo)`;

  const paymentDetailForSubmit = (): string | undefined => {
    if (payment === "card") {
      return `${cardBrand(cardNumber)} •••• ${digitsOnly(cardNumber).slice(-4)}`;
    }
    if (payment === "wallet") {
      return `${walletProvider} •••• ${digitsOnly(walletPhone).slice(-4)}`;
    }
    return undefined;
  };

  const validateDetails = () => {
    const normalized = normalizePhone(phone);
    if (!/^03\d{9}$/.test(normalized)) {
      return "Enter a valid Pakistani mobile number, e.g. 0300 1234567.";
    }
    if (note.length > 300) {
      return "Keep your note for the kitchen under 300 characters.";
    }
    return null;
  };

  const validatePayment = () => {
    if (payment === "card") {
      if (cardName.trim().length < 2) return "Add the name on the card.";
      const digits = digitsOnly(cardNumber);
      if (digits.length < 13 || digits.length > 19) {
        return "Enter a 16-digit card number for this demo payment.";
      }
      const expiry = digitsOnly(cardExpiry);
      if (expiry.length !== 4) return "Use the MM/YY expiry format.";
      const month = Number(expiry.slice(0, 2));
      if (month < 1 || month > 12) return "Check the expiry month.";
      if (digitsOnly(cardCvc).length < 3) return "Add the 3-digit CVC.";
    }
    if (payment === "wallet") {
      const normalized = normalizePhone(walletPhone);
      if (!/^03\d{9}$/.test(normalized)) {
        return "Enter the mobile number registered with your wallet.";
      }
    }
    return null;
  };

  const goNext = () => {
    setError(null);
    if (step === 0) {
      const message = validateDetails();
      if (message) return setError(message);
      setStep(1);
      return;
    }
    if (step === 1) {
      const message = validatePayment();
      if (message) return setError(message);
      setStep(2);
    }
  };

  const goBack = () => {
    setError(null);
    if (step === 0) return;
    setStep((step - 1) as Step);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || done) return;
    setError(null);

    const detailsError = validateDetails();
    if (detailsError) {
      setStep(0);
      setError(detailsError);
      return;
    }
    const paymentError = validatePayment();
    if (paymentError) {
      setStep(1);
      setError(paymentError);
      return;
    }
    if (lines.length === 0) {
      setError("Your bag is empty — add a box before checking out.");
      return;
    }

    if (attemptRef.current?.signature !== signature) {
      attemptRef.current = { signature, key: createIdempotencyKey() };
    }
    const idempotencyKey = attemptRef.current.key;

    setPending(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map(({ deal, qty }) => ({ dealId: deal.id, qty })),
          idempotencyKey,
          payment,
          ...(paymentDetailForSubmit()
            ? { paymentDetail: paymentDetailForSubmit() }
            : {}),
          customerPhone: normalizePhone(phone),
          ...(note.trim() ? { note: note.trim() } : {}),
        }),
      });

      const payload: unknown = await response.json().catch(() => null);
      const data = payload as
        | { ok?: boolean; receipt?: ReservationReceipt; error?: string }
        | null;

      if (!response.ok || !data?.ok || !data.receipt) {
        setError(
          data?.error ??
            "We couldn’t lock in your reservation just now. Your bag is still saved — please try again.",
        );
        setPending(false);
        return;
      }

      setReceipt(data.receipt);
      setDone(true);
      clear();
      router.push(`/orders/${data.receipt.orderId}/success`);
    } catch (submitError) {
      console.error("[checkout] reservation request failed", submitError);
      setError(
        "We couldn’t reach the kitchen just now. Check your connection and try again — your bag is still saved.",
      );
      setPending(false);
    }
  };

  if (done && receipt) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] border-2 border-ink bg-paper p-8 text-center shadow-pop">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-leaf text-cream shadow-pop-sm">
          <Check className="h-9 w-9" strokeWidth={2.6} />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">
          You&apos;re a hero!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Order <strong>{receipt.code}</strong> is locked in. Taking you to your
          confirmation…
        </p>
        <Link
          href={`/orders/${receipt.orderId}/success`}
          className="mt-5 inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-sm font-bold text-ink shadow-pop-sm"
        >
          View confirmation
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-[2rem] border-2 border-dashed border-ink/25 bg-paper/70 px-6 py-14 text-center">
        <span className="dot-grid grid h-24 w-24 place-items-center rounded-full border-2 border-ink bg-paper shadow-pop-sm">
          <Bag className="h-9 w-9 text-leaf" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">
          Your bag is empty
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          Add a fresh surplus box from today&apos;s drops and it will be waiting
          here at checkout — pickup code, payment and all.
        </p>
        <Link
          href="/deals"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-saffron px-6 font-display text-sm font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          Browse today&apos;s deals
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      {/* Main */}
      <form onSubmit={submit} noValidate className="space-y-6">
        {/* Steps */}
        <ol className="grid grid-cols-3 gap-2 sm:gap-3">
          {steps.map((item, index) => {
            const active = step === index;
            const complete = step > index;
            return (
              <li key={item.title}>
                <button
                  type="button"
                  onClick={() => {
                    if (index < step) {
                      setStep(index as Step);
                      setError(null);
                    }
                  }}
                  disabled={index > step}
                  aria-current={active ? "step" : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-2xl border-2 px-3 py-3 text-left transition-all sm:px-4 ${
                    active
                      ? "border-ink bg-ink text-cream shadow-pop-sm"
                      : complete
                        ? "border-ink bg-leaf-tint text-ink"
                        : "border-ink/15 bg-paper text-ink-soft"
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink text-[0.68rem] font-extrabold ${
                      active
                        ? "bg-saffron text-ink"
                        : complete
                          ? "bg-leaf text-cream"
                          : "bg-cream text-ink-soft"
                    }`}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="hidden truncate font-display text-xs font-extrabold sm:block sm:text-sm">
                      {item.title}
                    </span>
                    <span className="truncate font-display text-xs font-extrabold sm:hidden">
                      {item.short}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border-2 border-chili bg-chili-soft px-4 py-3 text-sm font-bold leading-relaxed text-ink"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chili" />
            {error}
          </p>
        )}

        {/* Step 0 — pickup & contact */}
        {step === 0 && (
          <section className="animate-rise rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-7">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-saffron">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="eyebrow text-leaf">Step 1</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                  Pickup details & contact
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  All orders are pickup-only from the kitchen. We share your
                  number so the kitchen can ping you if your box is ready early.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <span className={labelClass}>Your kitchens</span>
                <ul className="space-y-2.5">
                  {uniqueRestaurants.map((restaurant) => (
                    <li
                      key={`${restaurant.name}-${restaurant.area}`}
                      className="flex items-start gap-3 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-3"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink bg-paper">
                        <Store className="h-4 w-4 text-leaf" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-sm font-extrabold">
                          {restaurant.name}
                        </p>
                        <p className="text-xs font-semibold text-ink-soft">
                          {restaurant.area}, Karachi · Pickup{" "}
                          {Array.from(restaurant.pickups).join(", ")}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-name" className={labelClass}>
                    Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={profile.name}
                    readOnly
                    className={`${inputClass} cursor-default bg-cream-deep/60 text-ink-soft`}
                  />
                </div>
                <div>
                  <label htmlFor="checkout-phone" className={labelClass}>
                    Mobile number for pickup updates
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft" />
                    <input
                      id="checkout-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="0300 1234567"
                      aria-required="true"
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                  <p className="mt-1 text-[0.68rem] font-semibold text-ink-soft">
                    Only used for updates about this pickup.
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="checkout-note" className={labelClass}>
                    Note for the kitchen{" "}
                    <span className="font-semibold text-ink-soft">(optional)</span>
                  </label>
                  <span className="mb-1.5 text-[0.65rem] font-bold text-ink-soft">
                    {note.length}/300
                  </span>
                </div>
                <textarea
                  id="checkout-note"
                  name="note"
                  rows={3}
                  maxLength={300}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="e.g. Extra green chutney, no raita, arriving around 9:15…"
                  className="w-full rounded-2xl border-2 border-ink/15 bg-cream px-4 py-3 text-sm font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-ink-soft/55 focus:border-ink focus:ring-2 focus:ring-saffron/50"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                Pickup only — no delivery riders, no hidden fees. Show your
                pickup code at the counter during the window.
              </div>
            </div>
          </section>
        )}

        {/* Step 1 — payment */}
        {step === 1 && (
          <section className="animate-rise rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-7">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-saffron">
                <Wallet className="h-5 w-5" />
              </span>
              <div>
                <p className="eyebrow text-leaf">Step 2</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                  How would you like to pay?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  Pay at the counter, or try the demo online payment. This
                  prototype never charges real money.
                </p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Payment method"
              className="mt-6 grid gap-3"
            >
              {(
                [
                  {
                    id: "pay_at_pickup" as const,
                    title: "Pay at pickup",
                    body: "Cash or card at the kitchen counter — nothing charged now.",
                    icon: Store,
                    badge: "Most popular",
                  },
                  {
                    id: "card" as const,
                    title: "Debit / credit card",
                    body: "Simulated card payment. No real charge, no card stored.",
                    icon: Receipt,
                    badge: null,
                  },
                  {
                    id: "wallet" as const,
                    title: "JazzCash / EasyPaisa",
                    body: "Simulated mobile wallet payment. No real charge.",
                    icon: Phone,
                    badge: null,
                  },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const selected = payment === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setPayment(option.id);
                      setError(null);
                    }}
                    className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                      selected
                        ? "border-ink bg-ink text-cream shadow-[4px_4px_0_0_#f5b324]"
                        : "border-ink/15 bg-cream hover:border-ink"
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink ${
                        selected ? "bg-saffron text-ink" : "bg-paper text-ink"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-extrabold">
                          {option.title}
                        </span>
                        {"badge" in option && option.badge && (
                          <span className="rounded-full border-2 border-ink bg-saffron px-2 py-0.5 text-[0.58rem] font-extrabold uppercase tracking-[0.1em] text-ink">
                            {option.badge}
                          </span>
                        )}
                      </span>
                      <span
                        className={`mt-0.5 block text-xs font-semibold leading-relaxed ${
                          selected ? "text-cream/70" : "text-ink-soft"
                        }`}
                      >
                        {option.body}
                      </span>
                    </span>
                    <span
                      className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                        selected
                          ? "border-saffron bg-saffron text-ink"
                          : "border-ink/25 bg-paper"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" strokeWidth={3.2} />}
                    </span>
                  </button>
                );
              })}
            </div>

            {payment === "card" && (
              <div className="animate-rise mt-5 space-y-4 rounded-2xl border-2 border-dashed border-ink bg-cream p-4 sm:p-5">
                <p className="flex items-start gap-2 rounded-xl border-2 border-ink/10 bg-saffron-soft px-3 py-2 text-xs font-bold leading-relaxed text-ink">
                  <Sparkle className="mt-0.5 h-4 w-4 shrink-0" />
                  Demo card form — use any test number like 4242 4242 4242 4242.
                  We only send the last 4 digits to the server.
                </p>
                <div>
                  <label htmlFor="card-name" className={labelClass}>
                    Name on card
                  </label>
                  <input
                    id="card-name"
                    type="text"
                    autoComplete="cc-name"
                    value={cardName}
                    onChange={(event) => setCardName(event.target.value)}
                    className={inputClass}
                    placeholder="Ayesha Khan"
                  />
                </div>
                <div>
                  <label htmlFor="card-number" className={labelClass}>
                    Card number
                  </label>
                  <div className="relative">
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      value={cardNumber}
                      onChange={(event) =>
                        setCardNumber(formatCardNumber(event.target.value))
                      }
                      placeholder="4242 4242 4242 4242"
                      className={`${inputClass} pr-24`}
                    />
                    {cardNumber.length > 0 && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.08em]">
                        {cardBrand(cardNumber)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="card-expiry" className={labelClass}>
                      Expiry
                    </label>
                    <input
                      id="card-expiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      value={cardExpiry}
                      onChange={(event) =>
                        setCardExpiry(formatExpiry(event.target.value))
                      }
                      placeholder="MM/YY"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="card-cvc" className={labelClass}>
                      CVC
                    </label>
                    <div className="relative">
                      <input
                        id="card-cvc"
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        value={cardCvc}
                        onChange={(event) =>
                          setCardCvc(digitsOnly(event.target.value).slice(0, 4))
                        }
                        placeholder="123"
                        className={`${inputClass} pr-10`}
                      />
                      <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {payment === "wallet" && (
              <div className="animate-rise mt-5 space-y-4 rounded-2xl border-2 border-dashed border-ink bg-cream p-4 sm:p-5">
                <p className="flex items-start gap-2 rounded-xl border-2 border-ink/10 bg-saffron-soft px-3 py-2 text-xs font-bold leading-relaxed text-ink">
                  <Sparkle className="mt-0.5 h-4 w-4 shrink-0" />
                  Demo wallet form — no wallet PIN is requested and no real
                  payment is sent.
                </p>
                <div>
                  <span className={labelClass}>Wallet</span>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(["JazzCash", "EasyPaisa"] as const).map((provider) => {
                      const active = walletProvider === provider;
                      return (
                        <button
                          key={provider}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setWalletProvider(provider)}
                          className={`h-12 rounded-2xl border-2 px-4 font-display text-sm font-extrabold transition-all ${
                            active
                              ? "border-ink bg-ink text-cream shadow-pop-sm"
                              : "border-ink/15 bg-paper text-ink hover:border-ink"
                          }`}
                        >
                          {provider}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label htmlFor="wallet-phone" className={labelClass}>
                    Wallet mobile number
                  </label>
                  <input
                    id="wallet-phone"
                    type="tel"
                    inputMode="tel"
                    value={walletPhone}
                    onChange={(event) => setWalletPhone(event.target.value)}
                    placeholder="0300 1234567"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              Demo checkout: card and wallet entries stay in your browser except
              the last 4 digits. Never enter a real card number.
            </div>
          </section>
        )}

        {/* Step 2 — review */}
        {step === 2 && (
          <section className="animate-rise rounded-[1.75rem] border-2 border-ink bg-paper p-5 shadow-pop-sm sm:p-7">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-saffron">
                <Check className="h-5 w-5" strokeWidth={2.6} />
              </span>
              <div>
                <p className="eyebrow text-leaf">Step 3</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                  Review your rescue
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  One last look before we lock in your boxes and generate your
                  pickup code.
                </p>
              </div>
            </div>

            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
                <dt className="flex items-center justify-between text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  Pickup contact
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="text-[0.65rem] font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-2"
                  >
                    Edit
                  </button>
                </dt>
                <dd className="mt-1.5 font-display text-sm font-extrabold">
                  {profile.name}
                </dd>
                <dd className="text-xs font-semibold text-ink-soft">
                  {formatPhoneDisplay(phone) || "No phone yet"}
                </dd>
                {note.trim() && (
                  <dd className="mt-2 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2 text-xs font-semibold text-ink-soft">
                    “{note.trim()}”
                  </dd>
                )}
              </div>
              <div className="rounded-2xl border-2 border-ink/10 bg-cream p-4">
                <dt className="flex items-center justify-between text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                  Payment
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-[0.65rem] font-extrabold text-leaf underline decoration-saffron decoration-2 underline-offset-2"
                  >
                    Edit
                  </button>
                </dt>
                <dd className="mt-1.5 font-display text-sm font-extrabold">
                  {paymentLabel}
                </dd>
                <dd className="text-xs font-semibold text-ink-soft">
                  {payment === "pay_at_pickup"
                    ? `Rs. ${formatRs(subtotal)} due at the counter`
                    : `${paymentDetailForSubmit()} · demo, not charged`}
                </dd>
              </div>
            </dl>

            <ul className="mt-5 space-y-3">
              {lines.map(({ deal, qty }) => (
                <li
                  key={deal.id}
                  className="flex items-center gap-3.5 rounded-2xl border-2 border-ink/10 bg-cream p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
                    <Image
                      src={deal.image}
                      alt={deal.imageAlt}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-extrabold">
                      {qty} × {deal.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                      <Clock className="h-3.5 w-3.5 text-leaf" />
                      {deal.restaurant} · Pickup {deal.pickup}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-sm font-extrabold">
                      Rs. {formatRs(deal.price * qty)}
                    </p>
                    <p className="text-[0.68rem] font-semibold text-ink-soft line-through">
                      Rs. {formatRs(deal.originalPrice * qty)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-leaf-tint px-4 py-3 text-xs font-semibold leading-relaxed text-leaf-deep">
              <Tag className="mt-0.5 h-4 w-4 shrink-0" />
              You&apos;re saving Rs. {formatRs(savings)} on this order and keeping{" "}
              {count} {count === 1 ? "box" : "boxes"} of fresh food out of the
              bin.
            </div>
          </section>
        )}

        {/* Navigation */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {step === 0 ? (
            <Link
              href="/deals"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to deals
            </Link>
          ) : (
            <button
              type="button"
              onClick={goBack}
              disabled={pending}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-cream-deep disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          )}

          {step < 2 ? (
            <button
              type="button"
              onClick={goNext}
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-7 font-display text-base font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            >
              Continue to {steps[step + 1].short.toLowerCase()}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-full border-2 border-ink bg-saffron px-7 font-display text-base font-bold text-ink shadow-pop-sm transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none disabled:cursor-wait disabled:border-ink/20 disabled:bg-cream-deep disabled:text-ink-soft disabled:shadow-none"
            >
              {pending ? (
                <>
                  Locking in your boxes…
                  <Clock className="h-5 w-5 motion-safe:animate-spin" />
                </>
              ) : (
                <>
                  Confirm & lock in Rs. {formatRs(subtotal)}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          )}
        </div>
      </form>

      {/* Summary sidebar */}
      <aside className="lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper shadow-pop">
          <div className="flex items-center justify-between gap-3 border-b-2 border-ink/10 bg-cream px-5 py-4">
            <div>
              <p className="eyebrow text-leaf">Order summary</p>
              <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight">
                {count} {count === 1 ? "box" : "boxes"} in your bag
              </h2>
            </div>
            <span className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-ink bg-saffron shadow-pop-sm">
              <Bag className="h-5 w-5" />
            </span>
          </div>

          <ul className="max-h-[19rem] space-y-3 overflow-y-auto px-5 py-4">
            {lines.map(({ deal, qty }) => (
              <li key={deal.id} className="flex gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink/10 bg-cream-deep">
                  <Image
                    src={deal.image}
                    alt={deal.imageAlt}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-extrabold leading-tight">
                    {deal.title}
                  </p>
                  <p className="mt-0.5 truncate text-[0.68rem] font-semibold text-ink-soft">
                    {deal.restaurant} · {deal.area}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full border-2 border-ink bg-cream">
                      <button
                        type="button"
                        onClick={() => setQty(deal.id, qty - 1)}
                        aria-label={`Decrease quantity of ${deal.title}`}
                        className="grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold transition-colors hover:bg-cream-deep"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-xs font-extrabold">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty(deal.id, qty + 1)}
                        disabled={qty >= Math.max(0, Math.min(4, deal.unitsLeft))}
                        aria-label={`Increase quantity of ${deal.title}`}
                        className="grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold transition-colors hover:bg-cream-deep disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-extrabold">
                        Rs. {formatRs(deal.price * qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(deal.id)}
                        aria-label={`Remove ${deal.title} from bag`}
                        className="text-[0.65rem] font-bold text-chili underline underline-offset-2 hover:text-ink"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t-2 border-ink/10 bg-cream px-5 py-4 text-sm font-semibold">
            <div className="flex justify-between">
              <span className="text-ink-soft">Original menu value</span>
              <span className="text-ink-soft line-through">
                Rs. {formatRs(originalTotal)}
              </span>
            </div>
            <div className="flex justify-between text-leaf">
              <span>You save</span>
              <span>− Rs. {formatRs(savings)}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between border-t-2 border-dashed border-ink/15 pt-3">
              <span className="font-display text-base font-extrabold">
                {payment === "pay_at_pickup" ? "Pay at pickup" : "Total (demo)"}
              </span>
              <span className="font-display text-2xl font-extrabold">
                Rs. {formatRs(subtotal)}
              </span>
            </div>
            <p className="pt-1 text-[0.68rem] font-semibold text-ink-soft">
              No delivery fees · No hidden charges · Free cancellation before
              the kitchen starts packing
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 text-xs font-semibold leading-relaxed text-ink-soft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
          Your bag is saved on this device. If checkout fails, nothing is
          reserved and you can retry safely.
        </div>
      </aside>
    </div>
  );
}

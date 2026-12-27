import React, { useState } from 'react';
import { ArrowRight, Check, Lock, ShieldCheck, Truck } from 'lucide-react';
import { BOOK_META } from '../data/bookContent';

interface TwoStepOrderFormProps {
  id?: string;
}

export const TwoStepOrderForm: React.FC<TwoStepOrderFormProps> = ({ id }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [includeBump, setIncludeBump] = useState(false);
  const [error, setError] = useState('');

  const isUS = country === 'United States';
  const shippingCost = isUS ? 9.95 : 19.95;
  const bumpCost = includeBump ? 7.0 : 0;
  const totalDue = (shippingCost + bumpCost).toFixed(2);

  const handleStepOne = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Enter your full name so we know who to address the copy to.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address for your instant digital bonuses.');
      return;
    }
    if (!address.trim() || !city.trim()) {
      setError('Enter your shipping address and city to calculate shipping.');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleStepTwo = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStep(3);
  };

  return (
    <div
      id={id}
      className="bg-surface text-ink border-2 border-rule-strong rounded-md overflow-hidden"
    >
      {/* Top 2-Step Progress Tabs (Signature Expert Secrets style) */}
      <div className="grid grid-cols-2 border-b border-rule bg-surface-alt">
        <button
          type="button"
          onClick={() => step !== 3 && setStep(1)}
          className={`py-3 px-4 text-left border-b-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-inset ${
            step === 1
              ? 'border-royal bg-surface text-ink'
              : 'border-transparent text-ink-muted hover:text-ink'
          }`}
        >
          <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-royal">
            Step 1
          </span>
          <span className="block text-xs sm:text-sm font-semibold">
            Shipping Info
          </span>
        </button>

        <div
          className={`py-3 px-4 text-left border-b-2 ${
            step === 2
              ? 'border-royal bg-surface text-ink'
              : 'border-transparent text-ink-muted'
          }`}
        >
          <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-royal">
            Step 2
          </span>
          <span className="block text-xs sm:text-sm font-semibold">
            Confirm Copy
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6 text-left">
        {step === 1 && (
          <form onSubmit={handleStepOne} noValidate className="space-y-3.5">
            <div className="pb-2 border-b border-rule">
              <p className="text-xs font-mono uppercase tracking-wider text-crimson font-semibold">
                Retail Value {BOOK_META.totalRetailValue} · FREE Book Today
              </p>
              <p className="text-sm font-semibold text-ink mt-0.5">
                Where should we rush your copy + 3 free bonuses?
              </p>
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`${id ?? 'order'}-name`}
                className="block text-xs font-medium text-ink-soft"
              >
                Full Name *
              </label>
              <input
                id={`${id ?? 'order'}-name`}
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Your full name..."
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-rule-strong rounded-xs text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`${id ?? 'order'}-email`}
                className="block text-xs font-medium text-ink-soft"
              >
                Email Address (for instant PDF + bonuses) *
              </label>
              <input
                id={`${id ?? 'order'}-email`}
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-rule-strong rounded-xs text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor={`${id ?? 'order'}-address`}
                className="block text-xs font-medium text-ink-soft"
              >
                Street Address *
              </label>
              <input
                id={`${id ?? 'order'}-address`}
                type="text"
                required
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  if (error) setError('');
                }}
                placeholder="123 Main St, Apt 4B"
                className="w-full px-3.5 py-2.5 text-sm bg-surface border border-rule-strong rounded-xs text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor={`${id ?? 'order'}-city`}
                  className="block text-xs font-medium text-ink-soft"
                >
                  City / Postal *
                </label>
                <input
                  id={`${id ?? 'order'}-city`}
                  type="text"
                  required
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="City, ZIP"
                  className="w-full px-3.5 py-2.5 text-sm bg-surface border border-rule-strong rounded-xs text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor={`${id ?? 'order'}-country`}
                  className="block text-xs font-medium text-ink-soft"
                >
                  Country
                </label>
                <select
                  id={`${id ?? 'order'}-country`}
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-surface border border-rule-strong rounded-xs text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal"
                >
                  <option value="United States">United States ({BOOK_META.shippingUS})</option>
                  <option value="International">International ({BOOK_META.shippingIntl})</option>
                </select>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-crimson">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-cta hover:bg-cta-hover text-white font-bold text-sm sm:text-base tracking-tight rounded-xs transition duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2"
            >
              Go To Step #2
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between pt-1 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-royal" />
                Availability: <strong className="text-ink">In Stock</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-royal" />
                256-Bit Encrypted
              </span>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleStepTwo} className="space-y-4">
            <div className="pb-3 border-b border-rule space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium text-ink">
                  {BOOK_META.title} (6×9 Print)
                </span>
                <span className="font-mono font-semibold text-crimson tabular-nums">
                  FREE
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-soft">
                <span>3 Digital Bonuses ({BOOK_META.totalRetailValue} Value)</span>
                <span className="font-mono font-semibold text-royal">INCLUDED</span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-soft">
                <span>Shipping &amp; Handling ({country})</span>
                <span className="font-mono tabular-nums">
                  ${shippingCost.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Signature Expert Secrets Dashed Yellow Order Bump */}
            <label className="block p-3.5 bg-highlight/60 border-2 border-dashed border-crimson rounded-xs cursor-pointer">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={includeBump}
                  onChange={(e) => setIncludeBump(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-crimson cursor-pointer"
                />
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-crimson uppercase tracking-wide">
                    YES! Add the Printable Tactics Deck (+{BOOK_META.orderBumpPrice})
                  </span>
                  <p className="mt-1 text-ink-soft">
                    One-time offer: add all 30+ Punisher Tactics &amp; Deflection
                    cards formatted for quick review before hard conversations.
                  </p>
                </div>
              </div>
            </label>

            <div className="flex items-center justify-between pt-2 border-t border-rule text-base font-bold">
              <span>Order Total</span>
              <span className="font-mono text-lg text-ink tabular-nums">
                ${totalDue}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-cta hover:bg-cta-hover text-white font-bold text-sm sm:text-base rounded-xs transition duration-150 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2"
            >
              YES! Rush Me My Copy (${totalDue})
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between text-xs text-ink-muted">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="underline underline-offset-2 hover:text-ink cursor-pointer"
              >
                ← Edit shipping info
              </button>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-royal" />
                Keep-The-Book Guarantee
              </span>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="space-y-4 py-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-royal/10 text-royal text-xs font-mono font-semibold uppercase tracking-wider">
              <Check className="w-4 h-4" />
              Copy Reserved
            </div>
            <h3 className="text-lg font-bold text-ink">
              Your copy is queued, {fullName.split(' ')[0]}!
            </h3>
            <p className="text-sm text-ink-soft leading-relaxed">
              Shipping to <strong className="text-ink">{address}, {city}</strong>{' '}
              and instant digital bonuses queued for{' '}
              <strong className="text-ink">{email}</strong> (Total:{' '}
              <span className="font-mono tabular-nums">${totalDue}</span>).
            </p>
            <p className="text-xs text-ink-muted bg-surface-alt p-3 border border-rule">
              Local dev mode: wire Stripe / ClickFunnels / Lemon Squeezy checkout
              to Step 2 when ready for live payments.
            </p>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setIncludeBump(false);
              }}
              className="text-xs font-semibold text-royal underline underline-offset-4 hover:text-royal-dark cursor-pointer"
            >
              Test another order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

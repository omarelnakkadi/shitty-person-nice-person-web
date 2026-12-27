import React from 'react';
import { BOOK_META } from '../data/bookContent';

interface BookCoverProps {
  size?: 'sm' | 'md' | 'lg';
  tilt?: 'left' | 'right' | 'none';
}

export const BookCover: React.FC<BookCoverProps> = ({
  size = 'lg',
  tilt = 'none',
}) => {
  const sizeClass =
    size === 'sm'
      ? 'w-24'
      : size === 'md'
        ? 'w-48 sm:w-56'
        : 'w-56 sm:w-64';

  const tiltClass =
    tilt === 'left'
      ? '-rotate-3 hover:rotate-0 transition-transform duration-300'
      : tilt === 'right'
        ? 'rotate-3 hover:rotate-0 transition-transform duration-300'
        : '';

  const isSmall = size === 'sm';

  return (
    <div
      className={`relative mx-auto select-none ${sizeClass} ${tiltClass}`}
      aria-label={`Book cover for ${BOOK_META.title} by ${BOOK_META.author}`}
    >
      {/* Realistic page-edge stack */}
      {!isSmall && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-xs bg-surface-alt border border-rule-strong shadow-lg"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-1 translate-y-1 rounded-xs bg-surface border border-rule-strong"
          />
        </>
      )}

      {/* Main 6x9 trade paperback face */}
      <div
        className={`relative aspect-[2/3] w-full rounded-xs bg-navy-deep text-white border border-white/15 overflow-hidden flex flex-col justify-between shadow-[0_20px_45px_rgba(14,20,29,0.28)] ${
          isSmall ? 'p-2.5' : 'p-6'
        }`}
      >
        <div
          aria-hidden="true"
          className={`book-cover-spine pointer-events-none absolute inset-y-0 left-0 ${
            isSmall ? 'w-3' : 'w-9'
          }`}
        />

        {!isSmall && (
          <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-2.5">
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/70">
              First Edition
            </span>
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-gold font-semibold">
              6×9 Print
            </span>
          </div>
        )}

        <div className={`relative z-10 my-auto text-left ${isSmall ? 'py-1' : 'py-3'}`}>
          {!isSmall && (
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-gold mb-2.5">
              The Punisher / Punished Script
            </p>
          )}
          <p
            className={`font-serif font-semibold tracking-tight leading-[1.03] text-white ${
              isSmall
                ? 'text-xs'
                : size === 'md'
                  ? 'text-2xl sm:text-3xl'
                  : 'text-3xl sm:text-4xl'
            }`}
          >
            Shitty
            <br />
            Person,
          </p>
          <div
            className={`${isSmall ? 'my-1 h-px w-4' : 'my-2.5 h-0.5 w-10'} bg-cta`}
            aria-hidden="true"
          />
          <p
            className={`font-serif italic font-normal tracking-tight leading-[1.05] text-white/90 ${
              isSmall
                ? 'text-xs'
                : size === 'md'
                  ? 'text-2xl sm:text-3xl'
                  : 'text-3xl sm:text-4xl'
            }`}
          >
            Nice Person
          </p>
          {!isSmall && (
            <p className="mt-3 text-[11px] leading-relaxed text-white/75">
              How power manufactures “fine”—and how to step outside the cycle.
            </p>
          )}
        </div>

        <div
          className={`relative z-10 border-t border-white/15 flex items-baseline justify-between ${
            isSmall ? 'pt-1' : 'pt-2.5'
          }`}
        >
          <span
            className={`font-mono uppercase text-white ${
              isSmall ? 'text-[6px] tracking-wider' : 'text-[10px] tracking-[0.16em]'
            }`}
          >
            {BOOK_META.author}
          </span>
          {!isSmall && (
            <span className="font-mono text-[10px] text-white/60 tabular-nums">
              04 CH
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useRef } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { CHAPTER_ONE_EXCERPT, BOOK_META } from '../data/bookContent';

interface ChapterPreviewModalProps {
  open: boolean;
  onClose: () => void;
  onClaimBook: () => void;
}

export const ChapterPreviewModal: React.FC<ChapterPreviewModalProps> = ({
  open,
  onClose,
  onClaimBook,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/80 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-surface border border-rule-strong p-6 sm:p-10 text-left rounded-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule pb-4 mb-6">
          <div>
            <p className="font-mono text-xs tracking-widest uppercase text-royal font-semibold">
              {CHAPTER_ONE_EXCERPT.chapterNumber} · Verbatim Excerpt
            </p>
            <h2
              id="chapter-preview-title"
              className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-ink leading-tight"
            >
              {CHAPTER_ONE_EXCERPT.title}
            </h2>
            <p className="mt-1 text-xs font-mono text-ink-muted">
              From {BOOK_META.title} by {BOOK_META.author}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close chapter preview"
            className="p-2 text-ink-muted hover:text-ink border border-transparent hover:border-rule transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 font-serif text-base sm:text-lg leading-relaxed text-ink-soft">
          {CHAPTER_ONE_EXCERPT.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-rule flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm text-ink-muted">
            Get the complete 4-chapter edition in instant PDF/EPUB or 6×9 paperback.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onClaimBook();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-cta hover:bg-cta-hover text-white text-sm font-bold rounded-md transition duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta focus-visible:ring-offset-2 shrink-0 cursor-pointer"
          >
            Get Your Copy
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

# Shitty Person, Nice Person — Book Website

StoryBrand (SB7) landing page for **Omar El Nakkadi's** book *Shitty Person, Nice Person*, built with React 19, TypeScript, Tailwind CSS v4, and Vite (Cloudflare Workers Static Assets ready).

## Structure
- `BRANDSCRIPT.md` — Full 7-part SB7 BrandScript mapped to the manuscript.
- `src/data/bookContent.ts` — All book copy, 4-chapter summaries, pull-quotes, editions, and the Chapter 1 excerpt.
- `src/components/BookCover.tsx` — Typographic 6×9 trade-paperback cover artwork.
- `src/components/ChapterPreviewModal.tsx` — In-browser Chapter 1 reader modal.
- `src/components/OrderModal.tsx` — Edition reservation dialog with email validation.
- `src/components/Sb7Marker.tsx` — Toggleable SB7 Blueprint overlay badges.

## Commands
```bash
npm install
npm run dev      # Local dev server (http://127.0.0.1:5173/)
npm run build    # Type-check + production build to dist/
npm run deploy   # Build + deploy to Cloudflare Workers
```

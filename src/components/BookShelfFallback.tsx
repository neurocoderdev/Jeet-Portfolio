import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BookId, DESIGNER_PROFILE, PortfolioBook } from '../data/portfolio';

interface BookShelfFallbackProps {
  books: PortfolioBook[];
  selectedBookId: BookId | null;
  onSelectBook: (id: BookId) => void;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

export function BookShelfFallback({
  books,
  selectedBookId,
  onSelectBook,
}: BookShelfFallbackProps) {
  const [featuredIndex, setFeaturedIndex] = useState(() => {
    const idx = books.findIndex((b) => b.id === (selectedBookId ?? 'logofolio'));
    return idx >= 0 ? idx : 1;
  });
  const touchStartX = useRef<number | null>(null);

  const featuredBook = books[featuredIndex] ?? books[0];
  const featuredLight = isLightHex(featuredBook.spineColor);

  const cycle = (dir: -1 | 1) => {
    setFeaturedIndex((prev) => (prev + dir + books.length) % books.length);
  };

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    touchStartX.current = null;
    if (Math.abs(diff) > 36) cycle(diff > 0 ? 1 : -1);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between py-4 px-3 overflow-hidden">
      {/* Top Hero Stage: Realistic 3D-Lit Featured Hardcover Book */}
      <div
        className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4"
        style={{ perspective: '1200px' }}
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.button
            key={featuredBook.id}
            type="button"
            onClick={() => onSelectBook(featuredBook.id)}
            initial={{ opacity: 0, rotateY: -36, x: 24, scale: 0.94 }}
            animate={{ opacity: 1, rotateY: -16, x: 0, scale: 1 }}
            exit={{ opacity: 0, rotateY: 22, x: -24, scale: 0.94 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative group cursor-pointer focus:outline-none"
            aria-label={`Open ${featuredBook.title}`}
          >
            {/* Realistic grounded floor shadow beneath tilted book */}
            <div
              aria-hidden="true"
              className="absolute -bottom-5 left-3 right-0 h-6 rounded-full bg-black/28 blur-lg"
            />

            {/* Main Hardcover Front Plate */}
            <div
              className="relative w-[196px] sm:w-[224px] h-[270px] sm:h-[304px] rounded-r-[10px] rounded-l-[3px] flex flex-col justify-between p-5 pl-7 overflow-hidden text-left shadow-[10px_18px_36px_rgba(20,20,22,0.34),-2px_0_6px_rgba(0,0,0,0.22)]"
              style={{
                backgroundColor: featuredBook.spineColor,
                color: featuredBook.spineTextColor,
              }}
            >
              {/* Tactile linen cloth texture overlay */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.07] pointer-events-none"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, #fff 0, #fff 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, #000 0, #000 1px, transparent 1px, transparent 4px)',
                }}
              />

              {/* Crisp white left cloth binding spine strip */}
              <div
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-4 ${
                  featuredLight ? 'bg-black/10' : 'bg-white/92'
                }`}
              />
              {/* Spine fold crease shadow */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-4 w-3 bg-gradient-to-r from-black/24 to-transparent pointer-events-none"
              />
              {/* Diagonal soft studio sheen */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-white/14 via-transparent to-black/18 pointer-events-none"
              />

              {/* Top volume metadata */}
              <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] opacity-80">
                <span>VOL. {featuredBook.indexLabel}</span>
                <span>{DESIGNER_PROFILE.year}</span>
              </div>

              {/* Center editorial geometric plate + title */}
              <div className="relative z-10 my-auto">
                <div
                  className="w-14 h-14 rounded-full mb-4 border border-current/25 flex items-center justify-center font-serif italic text-2xl"
                  style={{
                    backgroundColor:
                      featuredBook.spineColor === '#fbc001'
                        ? '#141416'
                        : featuredBook.spineAccentColor,
                    color:
                      featuredBook.spineColor === '#fbc001'
                        ? '#fbc001'
                        : '#141416',
                  }}
                >
                  {featuredBook.indexLabel}
                </div>
                <h2 className="font-serif italic text-3xl sm:text-[34px] leading-[0.95]">
                  {featuredBook.title}
                </h2>
                <p className="mt-1.5 text-[11px] opacity-80">
                  {featuredBook.subtitle}
                </p>
              </div>

              {/* Bottom signature */}
              <div className="relative z-10 font-mono text-[9px] uppercase tracking-[0.18em] opacity-70">
                {DESIGNER_PROFILE.handle}
              </div>
            </div>

            {/* Real visible right-side cream page block edge (3D thickness!) */}
            <div
              aria-hidden="true"
              className="absolute top-[5px] bottom-[5px] -right-[14px] w-[14px] rounded-r-[3px]"
              style={{
                background:
                  'repeating-linear-gradient(to right, #D8D4C8 0px, #F6F3EB 2px, #E4E0D4 3px)',
                transform: 'rotateY(68deg)',
                transformOrigin: 'left center',
                boxShadow: 'inset 0 0 6px rgba(0,0,0,0.18)',
              }}
            />
          </motion.button>
        </AnimatePresence>

        {/* Crisp Open CTA button */}
        <button
          type="button"
          onClick={() => onSelectBook(featuredBook.id)}
          className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#141416] text-[#FAF8F2] text-xs font-semibold tracking-wide shadow-[0_10px_24px_rgba(20,20,22,0.22)] active:scale-95 transition-transform cursor-pointer"
        >
          <span>Open {featuredBook.title}</span>
          <ArrowRight size={14} className="text-[#fbc001]" />
        </button>
      </div>

      {/* Bottom Grounded Realistic 3D-Shaded Cloth Book Spine Shelf */}
      <div className="shrink-0 w-full pt-3 pb-1">
        <div className="w-full overflow-x-auto no-scrollbar">
          <div className="mx-auto flex items-end justify-center gap-1.5 sm:gap-2.5 min-w-max px-2 relative border-b-[11px] border-[#141416]">
            {/* #fbc001 brass trim inlay */}
            <div
              aria-hidden="true"
              className="absolute bottom-[-11px] left-0 right-0 h-[2.5px] bg-[#fbc001]"
            />

            {books.map((book, idx) => {
              const isActive = idx === featuredIndex;
              const heightPx = Math.round((book.height / 4.9) * 142);

              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    if (isActive) onSelectBook(book.id);
                    else setFeaturedIndex(idx);
                  }}
                  aria-pressed={isActive}
                  aria-label={`${book.indexLabel} ${book.title}`}
                  style={{
                    backgroundColor: book.spineColor,
                    color: book.spineTextColor,
                    height: `${heightPx}px`,
                  }}
                  className={`relative w-[38px] sm:w-[48px] flex flex-col items-center justify-between py-2.5 rounded-t-[4px] transition-all duration-300 ease-out cursor-pointer focus:outline-none ${
                    isActive
                      ? '-translate-y-3 shadow-[0_12px_24px_rgba(0,0,0,0.32)] ring-[1.5px] ring-[#fbc001]'
                      : 'shadow-[2px_4px_10px_rgba(0,0,0,0.2)] opacity-90 hover:opacity-100'
                  }`}
                >
                  {/* Top cream page edges peeking out above spine */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-[4px] left-[2px] right-[2px] h-[4px] rounded-t-[2px]"
                    style={{
                      background:
                        'repeating-linear-gradient(to right, #DCD8CC 0, #F7F4EC 2px, #E6E2D7 3px)',
                    }}
                  />
                  {/* Cylindrical rounded spine shading */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-t-[4px] pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(0,0,0,0.26) 0%, rgba(255,255,255,0.16) 22%, rgba(255,255,255,0) 52%, rgba(0,0,0,0.28) 100%)',
                    }}
                  />
                  {/* Top & bottom embossed foil lines */}
                  <span
                    aria-hidden="true"
                    className="relative z-10 w-6 h-[1.5px] opacity-65"
                    style={{ backgroundColor: book.spineAccentColor }}
                  />
                  <span className="relative z-10 font-mono text-[9.5px] font-bold opacity-90 -mt-1">
                    {book.indexLabel}
                  </span>
                  <span
                    className="relative z-10 font-sans text-[10px] font-bold tracking-[0.14em] uppercase whitespace-nowrap"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    {book.shortTitle}
                  </span>
                  <span
                    aria-hidden="true"
                    className="relative z-10 w-6 h-[1.5px] opacity-65"
                    style={{ backgroundColor: book.spineAccentColor }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

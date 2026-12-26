import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Mail, X } from 'lucide-react';
import { PageFlip } from 'page-flip';
import {
  BookId,
  DESIGNER_PROFILE,
  PortfolioBook,
  ProjectItem,
} from '../data/portfolio';
import {
  BookLeftPage,
  BookRightPage,
  buildSpreadsForBook,
} from './BookPages';

interface AccordionBookReaderProps {
  book: PortfolioBook;
  isModalOpen?: boolean;
  onCloseComplete: () => void;
  onJumpToBook: (id: BookId) => void;
  onOpenProject: (project: ProjectItem) => void;
}

/** Computes exact pixel page dimensions with generous top/bottom margin so book never clips */
function computePageSize(): { width: number; height: number; portrait: boolean } {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const portrait = vw < 768;

  // Reserve space for header (~60px) + footer (~68px) + generous cushion (~48px)
  const availW = portrait
    ? Math.max(260, Math.min(440, vw - 32))
    : Math.max(540, Math.min(1120, vw - 96));
  const availH = Math.max(300, Math.min(680, vh - 176));
  const aspect = 0.78; // single-page width / height

  if (portrait) {
    let h = availH;
    let w = Math.round(h * aspect);
    if (w > availW) {
      w = availW;
      h = Math.round(w / aspect);
    }
    return { width: w, height: h, portrait: true };
  }

  // Landscape spread: total width = 2 * pageWidth
  let h = availH;
  let w = Math.round(h * aspect);
  if (w * 2 > availW) {
    w = Math.floor(availW / 2);
    h = Math.round(w / aspect);
  }
  return { width: w, height: h, portrait: false };
}

/** Realistic physical hardcover & curved paper-page flipbook powered by StPageFlip */
export function AccordionBookReader({
  book,
  isModalOpen = false,
  onCloseComplete,
  onJumpToBook,
  onOpenProject,
}: AccordionBookReaderProps) {
  const spreads = useMemo(() => buildSpreadsForBook(book), [book]);
  const bookContainerRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const wheelAccumRef = useRef(0);
  const wheelCooldownRef = useRef(false);
  const [closing, setClosing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(2 + spreads.length * 2);
  const [pageDims, setPageDims] = useState(() => computePageSize());

  // Recompute exact book dimensions cleanly on resize / phone rotation
  useEffect(() => {
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => setPageDims(computePageSize()), 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const totalBookWidth = pageDims.portrait ? pageDims.width : pageDims.width * 2;
  const totalBookHeight = pageDims.height;

  useEffect(() => {
    setClosing(false);
    setCurrentPage(0);
    setTotalPages(2 + spreads.length * 2);

    let rafId = 0;
    let autoOpenTimer = 0;
    let destroyed = false;
    let pfInstance: PageFlip | null = null;

    // Defer via rAF so React 18 StrictMode's synchronous Mount->Cleanup->Mount
    // cancels Mount 1 BEFORE StPageFlip mutates/detaches any DOM nodes.
    rafId = window.requestAnimationFrame(() => {
      if (destroyed) return;
      const container = bookContainerRef.current;
      if (!container || !container.isConnected) return;

      // Enforce exact pixel box BEFORE PageFlip measures offsetWidth/offsetHeight
      container.style.width = `${totalBookWidth}px`;
      container.style.height = `${totalBookHeight}px`;

      const pages = Array.from(
        container.querySelectorAll<HTMLElement>('.pf-page-item'),
      );
      if (pages.length === 0) return;

      const pf = new PageFlip(container, {
        width: pageDims.width,
        height: pageDims.height,
        size: 'fixed',
        drawShadow: true,
        maxShadowOpacity: 0.56,
        flippingTime: 780,
        usePortrait: pageDims.portrait,
        autoSize: false,
        showCover: true,
        showPageCorners: true,
        mobileScrollSupport: false,
        swipeDistance: 22,
        clickEventForward: true,
        useMouseEvents: true,
        startPage: 0,
      });

      pf.loadFromHTML(pages);
      pfInstance = pf;
      pageFlipRef.current = pf;
      setTotalPages(pf.getPageCount());
      setCurrentPage(pf.getCurrentPageIndex());

      pf.on('flip', (e) => {
        if (typeof e.data === 'number') {
          setCurrentPage(e.data);
        }
      });

      // Smoothly swing open the front hardcover so the user immediately sees the book open
      autoOpenTimer = window.setTimeout(() => {
        if (!destroyed && pageFlipRef.current) {
          try {
            if (pageFlipRef.current.getCurrentPageIndex() === 0) {
              pageFlipRef.current.flipNext('bottom');
            }
          } catch {
            // Safe guard
          }
        }
      }, 380);
    });

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(autoOpenTimer);
      if (pfInstance) {
        try {
          pfInstance.destroy();
        } catch {
          // Ignore safe teardown edge case
        }
        pfInstance = null;
      }
      pageFlipRef.current = null;
    };
  }, [
    book.id,
    pageDims.height,
    pageDims.portrait,
    pageDims.width,
    spreads.length,
    totalBookHeight,
    totalBookWidth,
  ]);

  const flipNext = useCallback(() => {
    try {
      pageFlipRef.current?.flipNext('bottom');
    } catch {
      // Safe guard
    }
  }, []);

  const flipPrev = useCallback(() => {
    try {
      pageFlipRef.current?.flipPrev('bottom');
    } catch {
      // Safe guard
    }
  }, []);

  const triggerClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onCloseComplete();
    }, 340);
  }, [closing, onCloseComplete]);

  // Keyboard navigation
  useEffect(() => {
    if (isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        flipNext();
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        flipPrev();
      }
      if (e.key === 'Escape') {
        triggerClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipNext, flipPrev, isModalOpen, triggerClose]);

  // Vertical / horizontal scroll wheel turns pages cleanly
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (isModalOpen || wheelCooldownRef.current) return;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      wheelAccumRef.current += delta;
      if (Math.abs(wheelAccumRef.current) >= 48) {
        const forward = wheelAccumRef.current > 0;
        wheelAccumRef.current = 0;
        wheelCooldownRef.current = true;
        if (forward) flipNext();
        else flipPrev();
        window.setTimeout(() => {
          wheelCooldownRef.current = false;
        }, 620);
      }
    },
    [flipNext, flipPrev, isModalOpen],
  );

  const progressPct =
    totalPages <= 1 ? 100 : ((currentPage + 1) / totalPages) * 100;

  const bookKey = `${book.id}-${pageDims.portrait ? 'p' : 'l'}-${pageDims.width}x${pageDims.height}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: closing ? 0 : 1 }}
      transition={{ duration: closing ? 0.32 : 0.36, ease: [0.22, 1, 0.36, 1] }}
      onWheel={handleWheel}
      className="fixed inset-0 z-40 reader-ambient-backdrop matte-grain flex flex-col overflow-hidden text-white select-none"
    >
      {/* Minimal Top Bar */}
      <header className="relative z-30 h-[60px] flex items-center justify-between px-4 sm:px-9 shrink-0">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#fbc001] text-[#141416]">
            {book.indexLabel}
          </span>
          <span className="font-serif italic text-xl sm:text-[26px] text-white leading-none truncate">
            {book.title}
          </span>
          <span className="font-mono text-[10px] sm:text-[11px] text-white/55 ml-1 shrink-0">
            {String(currentPage + 1).padStart(2, '0')} /{' '}
            {String(totalPages).padStart(2, '0')}
          </span>
        </div>

        <button
          type="button"
          onClick={triggerClose}
          aria-label="Close book and return to shelf"
          className="inline-flex items-center gap-1.5 pl-3.5 pr-2.5 py-2 rounded-full bg-white/14 hover:bg-[#fbc001] text-white hover:text-[#141416] backdrop-blur-md transition-colors cursor-pointer text-xs font-semibold min-h-[38px]"
        >
          <span className="hidden sm:inline">Close</span>
          <X size={16} />
        </button>
      </header>

      {/* Main Centered StPageFlip Book Stage (exact pixel box prevents upward clipping!) */}
      <motion.div
        initial={{ scale: 0.94, y: 18 }}
        animate={{ scale: closing ? 0.9 : 1, y: closing ? 24 : 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-8 overflow-visible"
      >
        <div
          key={bookKey}
          className="relative shrink-0"
          style={{
            width: `${totalBookWidth}px`,
            height: `${totalBookHeight}px`,
          }}
        >
          <div
            ref={bookContainerRef}
            className="pf-book-root"
            style={{
              width: `${totalBookWidth}px`,
              height: `${totalBookHeight}px`,
            }}
          >
            {/* HARDCOVER FRONT */}
            <div className="pf-page-item" data-density="hard">
              <div
                className="relative w-full h-full flex flex-col justify-between p-6 sm:p-9 overflow-hidden pf-cover-hard"
                style={{
                  backgroundColor: book.spineColor,
                  color: book.spineTextColor,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-5 sm:w-6 bg-white/92 shadow-[inset_-4px_0_10px_rgba(0,0,0,0.16)]"
                />
                <div className="pl-5 sm:pl-6 flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] opacity-80">
                  <span>VOL. {book.indexLabel}</span>
                  <span>{DESIGNER_PROFILE.year}</span>
                </div>
                <div className="pl-5 sm:pl-6 my-auto">
                  <h2 className="font-serif italic text-4xl sm:text-5xl lg:text-6xl leading-[0.94]">
                    {book.title}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm opacity-82">
                    {book.subtitle}
                  </p>
                </div>
                <div className="pl-5 sm:pl-6 font-mono text-[10px] uppercase tracking-[0.2em] opacity-75">
                  {DESIGNER_PROFILE.handle} · {DESIGNER_PROFILE.location}
                </div>
              </div>
            </div>

            {/* INNER FLEXIBLE PAPER PAGES */}
            {spreads.flatMap((spread) => [
              <div
                key={`${spread.id}-L`}
                className="pf-page-item"
                data-density="soft"
              >
                <div
                  className="relative w-full h-full overflow-y-auto no-scrollbar pf-paper-left"
                  style={{
                    backgroundColor: book.spreadBg,
                    color: book.spreadInk,
                  }}
                >
                  <BookLeftPage
                    spread={spread}
                    onOpenProject={onOpenProject}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-10 book-gutter-left"
                  />
                </div>
              </div>,
              <div
                key={`${spread.id}-R`}
                className="pf-page-item"
                data-density="soft"
              >
                <div
                  className="relative w-full h-full overflow-y-auto no-scrollbar pf-paper-right"
                  style={{
                    backgroundColor: book.spreadBg,
                    color: book.spreadInk,
                  }}
                >
                  <BookRightPage
                    spread={spread}
                    onOpenProject={onOpenProject}
                    onNext={flipNext}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-10 book-gutter-right"
                  />
                </div>
              </div>,
            ])}

            {/* HARDCOVER BACK */}
            <div className="pf-page-item" data-density="hard">
              <div
                className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center pf-cover-hard"
                style={{
                  backgroundColor: book.spineColor,
                  color: book.spineTextColor,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-5 sm:w-6 bg-white/92 shadow-[inset_4px_0_10px_rgba(0,0,0,0.16)]"
                />
                <img
                  src="/logo.png"
                  alt="jeetghosh_in"
                  className="w-16 h-16 rounded-[12px] mb-4 shadow-md bg-white p-1"
                />
                <div className="font-mono text-xs tracking-[0.22em] uppercase opacity-90">
                  {DESIGNER_PROFILE.handle}
                </div>
                <div className="mt-1 font-mono text-[10px] opacity-65">
                  {DESIGNER_PROFILE.location} · {DESIGNER_PROFILE.year}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Bar: Corner Identity + Contact | Prev/Progress/Next | Hint */}
      <footer className="relative z-30 h-[68px] px-4 sm:px-9 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 shrink-0">
          <img
            src="/jeet-avatar.png"
            alt={DESIGNER_PROFILE.name}
            className="w-7 h-7 rounded-full object-cover ring-[1.5px] ring-[#fbc001]"
          />
          <span className="hidden sm:inline font-mono text-[11px] font-medium text-white/90">
            {DESIGNER_PROFILE.handle}
          </span>
          <button
            type="button"
            onClick={() => onJumpToBook('contact')}
            aria-label="Contact Jeet Ghosh"
            title="Contact"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#fbc001] text-[#141416] hover:bg-white transition-colors cursor-pointer"
          >
            <Mail size={14} />
          </button>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={flipPrev}
            disabled={currentPage === 0}
            aria-label="Previous page"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/14 hover:bg-[#fbc001] text-white hover:text-[#141416] disabled:opacity-25 disabled:hover:bg-white/14 disabled:hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="w-20 sm:w-44 h-[2px] rounded-full bg-white/20 overflow-hidden">
            <motion.div
              className="h-full bg-[#fbc001] rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <button
            type="button"
            onClick={flipNext}
            disabled={currentPage >= totalPages - 1}
            aria-label="Next page"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/14 hover:bg-[#fbc001] text-white hover:text-[#141416] disabled:opacity-25 disabled:hover:bg-white/14 disabled:hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <span className="hidden lg:inline font-mono text-[10px] tracking-[0.14em] uppercase text-white/50 shrink-0">
          Drag Corner · Scroll · Arrow Keys
        </span>
        <span className="w-7 lg:hidden shrink-0" aria-hidden="true" />
      </footer>
    </motion.div>
  );
}

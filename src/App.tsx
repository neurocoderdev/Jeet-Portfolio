import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import {
  BookId,
  DESIGNER_PROFILE,
  PORTFOLIO_BOOKS,
  PortfolioBook,
  ProjectItem,
} from './data/portfolio';
import { BookShelf3D } from './components/BookShelf3D';
import { AccordionBookReader } from './components/AccordionBookReader';
import { CaseStudyModal } from './components/CaseStudyModal';

export default function App() {
  const [hoveredBook, setHoveredBook] = useState<PortfolioBook | null>(null);
  const [openingBookId, setOpeningBookId] = useState<BookId | null>(null);
  const [openReaderBookId, setOpenReaderBookId] = useState<BookId | null>(null);
  const [activeProject, setActiveProject] = useState<{
    project: ProjectItem;
    book: PortfolioBook;
  } | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  const openReaderBook = openReaderBookId
    ? PORTFOLIO_BOOKS.find((b) => b.id === openReaderBookId) ?? null
    : null;

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  // Pick book up from the shelf → swing open in the full reader
  const handleOpenBook = useCallback(
    (id: BookId) => {
      if (openingBookId || openReaderBookId) return;
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      setHoveredBook(null);
      setOpeningBookId(id);
      transitionTimerRef.current = window.setTimeout(() => {
        setOpenReaderBookId(id);
      }, 220);
    },
    [openingBookId, openReaderBookId],
  );

  // Switch directly between open books inside the reader (e.g. corner Contact button)
  const handleJumpToBook = useCallback((id: BookId) => {
    setOpeningBookId(id);
    setOpenReaderBookId(id);
  }, []);

  // Close book → glide gently back into its shelf slot
  const handleReaderCloseComplete = useCallback(() => {
    setOpenReaderBookId(null);
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setOpeningBookId(null);
    }, 60);
  }, []);

  const handleNavigateModalProject = useCallback(
    (direction: -1 | 1) => {
      if (!activeProject) return;
      const list = activeProject.book.projects;
      if (list.length <= 1) return;
      const idx = list.findIndex((p) => p.id === activeProject.project.id);
      const nextIdx = (idx + direction + list.length) % list.length;
      setActiveProject({ project: list[nextIdx], book: activeProject.book });
    },
    [activeProject],
  );

  return (
    /* Locked 100dvh museum stage framed unmistakably in signature #fbc001 yellow */
    <div className="h-[100dvh] w-screen overflow-hidden bg-[#fbc001] p-2 sm:p-3 lg:p-4 flex">
      <div className="relative flex-1 studio-gallery-surface matte-grain rounded-[14px] sm:rounded-[18px] border-[1.5px] border-[#141416]/12 overflow-hidden shadow-[0_24px_64px_rgba(20,20,22,0.22)] flex flex-col justify-between">
        {/* Compact Responsive Top Bar with small Jeet Ghosh portrait */}
        <header className="relative z-20 flex items-center justify-between gap-2 px-3.5 sm:px-8 lg:px-10 py-3 sm:py-4 border-b border-[#141416]/8 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <img
              src="/jeet-avatar.png"
              alt={DESIGNER_PROFILE.name}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover ring-2 ring-[#fbc001] shadow-sm shrink-0"
            />
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-sans text-xs sm:text-[13px] font-bold tracking-[0.06em] text-[#141416] truncate">
                {DESIGNER_PROFILE.name}
              </span>
              <span className="font-mono text-[9.5px] sm:text-[10px] text-[#66635B] mt-0.5 truncate">
                @{DESIGNER_PROFILE.handle} · {DESIGNER_PROFILE.location}
              </span>
            </div>
          </div>

          <nav
            aria-label="Portfolio volumes"
            className="flex items-center gap-1.5 sm:gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] shrink-0"
          >
            <button
              type="button"
              onClick={() => handleOpenBook('about')}
              className="cursor-pointer px-2 sm:px-2.5 py-1.5 rounded-full text-[#141416]/75 hover:text-[#141416] hover:bg-[#fbc001]/28 transition-colors"
            >
              About
            </button>

            <div className="hidden md:flex items-center gap-1 border-x border-[#141416]/12 px-3">
              {PORTFOLIO_BOOKS.filter((b) => b.kind === 'section').map((book) => (
                <button
                  key={book.id}
                  type="button"
                  title={book.title}
                  onClick={() => handleOpenBook(book.id)}
                  className="cursor-pointer px-2 py-1 rounded-[5px] text-[#66635B] hover:text-[#141416] hover:bg-[#fbc001] transition-colors font-medium"
                >
                  {book.indexLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleOpenBook('contact')}
              aria-label="Contact Jeet Ghosh"
              className="inline-flex items-center gap-1.5 cursor-pointer px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#fbc001] text-[#141416] font-semibold hover:bg-[#141416] hover:text-[#fbc001] transition-colors"
            >
              <Mail size={12} />
              <span>Contact</span>
            </button>
          </nav>
        </header>

        {/* Straight, Centered 3D Bookshelf filling full vertical canvas (zero clipping!) */}
        <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center">
          <BookShelf3D
            books={PORTFOLIO_BOOKS}
            openingBookId={openingBookId}
            onOpenBook={handleOpenBook}
            onHoverBook={setHoveredBook}
          />
        </main>

        {/* Clean Single-Line Footer showing active hovered book or subtle hint */}
        <footer className="relative z-20 px-4 sm:px-8 lg:px-10 py-3 sm:py-3.5 border-t border-[#141416]/8 flex items-center justify-between gap-3 shrink-0 min-h-[46px]">
          <div className="flex items-center gap-2.5 min-w-0">
            <AnimatePresence mode="wait">
              {hoveredBook ? (
                <motion.div
                  key={hoveredBook.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="flex items-baseline gap-2 truncate"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#fbc001] text-[#141416]">
                    {hoveredBook.indexLabel}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#141416]">
                    {hoveredBook.title}
                  </span>
                  <span className="hidden sm:inline text-xs text-[#66635B] truncate">
                    — {hoveredBook.subtitle}
                  </span>
                </motion.div>
              ) : (
                <motion.span
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="font-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.14em] text-[#66635B]"
                >
                  <span className="hidden md:inline">
                    Hover a book to lift · Click to open
                  </span>
                  <span className="md:hidden">
                    Swipe spines · Tap to open
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-[#66635B] shrink-0">
            Portfolio {DESIGNER_PROFILE.year}
          </span>
        </footer>
      </div>

      {/* Full-Screen Flexible Paper-Curl Hardcover Book Reader */}
      {openReaderBook && (
        <AccordionBookReader
          book={openReaderBook}
          isModalOpen={Boolean(activeProject)}
          onCloseComplete={handleReaderCloseComplete}
          onJumpToBook={handleJumpToBook}
          onOpenProject={(project) =>
            setActiveProject({ project, book: openReaderBook })
          }
        />
      )}

      {/* Responsive Case Study Lightbox Modal */}
      <CaseStudyModal
        project={activeProject?.project ?? null}
        book={activeProject?.book ?? null}
        onClose={() => setActiveProject(null)}
        onPrev={
          activeProject && activeProject.book.projects.length > 1
            ? () => handleNavigateModalProject(-1)
            : undefined
        }
        onNext={
          activeProject && activeProject.book.projects.length > 1
            ? () => handleNavigateModalProject(1)
            : undefined
        }
      />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { PortfolioBook, ProjectItem } from '../data/portfolio';

interface CaseStudyModalProps {
  project: ProjectItem | null;
  book: PortfolioBook | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export function CaseStudyModal({
  project,
  book,
  onClose,
  onPrev,
  onNext,
}: CaseStudyModalProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNext, onPrev, project]);

  return (
    <AnimatePresence>
      {project && book && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#12100A]/86 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[92dvh] overflow-y-auto no-scrollbar rounded-[18px] bg-[#FAF8F2] text-[#141416] shadow-[0_32px_80px_rgba(0,0,0,0.55)] grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/92 text-[#141416] border border-[#141416]/12 shadow-sm hover:bg-[#fbc001] transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Left visual artwork plate */}
            <div
              className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[520px] flex items-center justify-center p-6 sm:p-10 overflow-hidden"
              style={{ backgroundColor: project.secondaryColor }}
            >
              {!imageError ? (
                <img
                  src={project.imagePath}
                  alt={project.title}
                  onError={() => setImageError(true)}
                  className="max-h-[460px] w-full object-contain rounded-[10px] shadow-[0_18px_40px_rgba(0,0,0,0.2)]"
                />
              ) : (
                <div className="relative w-full h-full min-h-[280px] flex flex-col justify-between p-8 rounded-[12px] border border-black/10 overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full opacity-90"
                    style={{ backgroundColor: project.accentColor }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-8 right-12 w-24 h-24 rounded-full border-2 opacity-40"
                    style={{ borderColor: project.accentColor }}
                  />
                  <div className="relative z-10 font-mono text-xs uppercase tracking-[0.2em] text-[#14171F]/70 mix-blend-normal">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/85 text-[#14171F]">
                      {project.category} · {project.year}
                    </span>
                  </div>
                  <div className="relative z-10">
                    {project.bengaliLabel && (
                      <div
                        className="font-bengali text-3xl font-semibold mb-1"
                        style={{ color: project.accentColor }}
                      >
                        {project.bengaliLabel}
                      </div>
                    )}
                    <div className="font-serif italic text-4xl sm:text-5xl text-[#14171F] bg-white/88 inline-block px-4 py-2 rounded-[8px] shadow-sm">
                      {project.title.replace(/^কোল্যাব\s*\((.*)\)$/, '$1')}
                    </div>
                    <p className="mt-4 font-mono text-[11px] bg-white/85 text-[#14171F]/75 inline-block px-2.5 py-1 rounded">
                      Asset slot: {project.imagePath}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right editorial metadata & narrative rail */}
            <div className="lg:col-span-5 flex flex-col justify-between p-7 sm:p-10">
              <div>
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#646A7A] mb-4">
                  <span>VOL. {book.indexLabel}</span>
                  <span>/</span>
                  <span>{book.title}</span>
                </div>

                <h2 className="font-serif text-4xl sm:text-[44px] leading-[0.98] text-[#14171F]">
                  {project.title}
                </h2>
                <p className="mt-2 font-sans text-sm font-medium text-[#9A7400]">
                  {project.subtitle}
                </p>

                <div className="my-6 h-px bg-[#14171F]/10" />

                <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#3A4050]">
                  {project.description}
                </p>

                <dl className="mt-7 grid grid-cols-2 gap-4 text-xs border-t border-[#14171F]/10 pt-5">
                  <div>
                    <dt className="font-mono uppercase tracking-widest text-[#646A7A] text-[10px]">
                      Year
                    </dt>
                    <dd className="mt-1 font-semibold text-[#14171F]">
                      {project.year}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono uppercase tracking-widest text-[#646A7A] text-[10px]">
                      Discipline
                    </dt>
                    <dd className="mt-1 font-semibold text-[#14171F]">
                      {project.category}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#ECEAE4] text-[#2A303E]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {(onPrev || onNext) && (
                <div className="mt-8 pt-5 border-t border-[#14171F]/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onPrev}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#14171F]/75 hover:text-[#14171F] transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#14171F]/75 hover:text-[#14171F] transition-colors cursor-pointer"
                  >
                    Next <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

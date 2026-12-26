import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Instagram,
  Mail,
  MapPin,
  Maximize2,
  Phone,
} from 'lucide-react';
import { DESIGNER_PROFILE, PortfolioBook, ProjectItem } from '../data/portfolio';

export type SpreadEntry =
  | {
      id: string;
      leftNum: string;
      rightNum: string;
      type: 'about';
      book: PortfolioBook;
    }
  | {
      id: string;
      leftNum: string;
      rightNum: string;
      type: 'contact';
      book: PortfolioBook;
    }
  | {
      id: string;
      leftNum: string;
      rightNum: string;
      type: 'cover';
      book: PortfolioBook;
    }
  | {
      id: string;
      leftNum: string;
      rightNum: string;
      type: 'project';
      book: PortfolioBook;
      project: ProjectItem;
    };

export function buildSpreadsForBook(book: PortfolioBook): SpreadEntry[] {
  if (book.id === 'about') {
    return [{ id: 'about-01', leftNum: '01', rightNum: '02', type: 'about', book }];
  }
  if (book.id === 'contact') {
    return [{ id: 'contact-01', leftNum: '01', rightNum: '02', type: 'contact', book }];
  }
  return [
    { id: `${book.id}-cover`, leftNum: '01', rightNum: '02', type: 'cover', book },
    ...book.projects.map((project, idx) => ({
      id: `${book.id}-${project.id}`,
      leftNum: String(idx * 2 + 3).padStart(2, '0'),
      rightNum: String(idx * 2 + 4).padStart(2, '0'),
      type: 'project' as const,
      book,
      project,
    })),
  ];
}

function ProjectArtPlate({
  project,
  dark,
  onExpand,
}: {
  project: ProjectItem;
  dark: boolean;
  onExpand?: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="group relative w-full h-full min-h-[240px] rounded-[10px] overflow-hidden flex items-center justify-center p-5 sm:p-7"
      style={{ backgroundColor: project.secondaryColor }}
    >
      {!imgError ? (
        <img
          src={project.imagePath}
          alt={project.title}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full max-h-[420px] object-contain rounded-[6px] transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="relative w-full h-full min-h-[220px] flex flex-col justify-between p-6 sm:p-8 rounded-[8px] overflow-hidden border border-black/8">
          <div
            aria-hidden="true"
            className="absolute -right-14 -bottom-14 w-56 h-56 rounded-full opacity-90 transition-transform duration-700 group-hover:scale-110"
            style={{ backgroundColor: project.accentColor }}
          />
          <div
            aria-hidden="true"
            className="absolute top-10 right-10 w-24 h-24 rounded-full border-[1.5px] opacity-40"
            style={{ borderColor: project.accentColor }}
          />
          <span
            className={`relative z-10 inline-block w-fit px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest ${
              dark ? 'bg-black/45 text-white/90' : 'bg-white/88 text-[#14171F]'
            }`}
          >
            {project.category}
          </span>
          <div className="relative z-10">
            {project.bengaliLabel && (
              <div
                className="font-bengali text-3xl font-semibold mb-1"
                style={{ color: project.accentColor }}
              >
                {project.bengaliLabel}
              </div>
            )}
            <div
              className={`font-serif italic text-3xl sm:text-[42px] leading-[1.02] px-3.5 py-1.5 rounded-[8px] inline-block shadow-sm ${
                dark
                  ? 'bg-black/50 text-white backdrop-blur-sm'
                  : 'bg-white/90 text-[#14171F]'
              }`}
            >
              {project.title.replace(/^কোল্যাব\s*\((.*)\)$/, '$1')}
            </div>
            <div
              className={`mt-3 font-mono text-[10px] px-2.5 py-1 rounded w-fit ${
                dark ? 'bg-black/45 text-white/75' : 'bg-white/80 text-[#646A7A]'
              }`}
            >
              {project.imagePath}
            </div>
          </div>
        </div>
      )}

      {onExpand && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          aria-label={`Expand ${project.title}`}
          className="absolute bottom-3.5 right-3.5 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/92 text-[#14171F] shadow-md hover:scale-105 transition-transform cursor-pointer"
        >
          <Maximize2 size={14} />
        </button>
      )}
    </div>
  );
}

/** Left page of any spread */
export function BookLeftPage({
  spread,
  onOpenProject,
}: {
  spread: SpreadEntry;
  onOpenProject: (project: ProjectItem) => void;
}) {
  const { book } = spread;
  const dark = Boolean(book.spreadDark);
  const subtle = dark ? 'text-white/55' : 'text-[#646A7A]';

  if (spread.type === 'about') {
    return (
      <div
        className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-3"
        style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className={`font-mono text-[11px] ${subtle}`}>{spread.leftNum}</span>
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#fbc001]/24 text-[#141416]">
            <MapPin size={11} /> {DESIGNER_PROFILE.location}
          </span>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/jeet-avatar.png"
              alt={DESIGNER_PROFILE.name}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover ring-2 ring-[#fbc001] shrink-0"
            />
            <div>
              <p className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.2em] text-[#9A7400]">
                {DESIGNER_PROFILE.greeting} — Graphic Designer
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[0.94] text-[#141416]">
                {DESIGNER_PROFILE.name}
              </h2>
            </div>
          </div>
          <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[#2F3545]">
            {DESIGNER_PROFILE.bio}
          </p>
          <p className="mt-2.5 text-xs sm:text-[12.5px] leading-relaxed text-[#52596B]">
            {DESIGNER_PROFILE.bioExtra}
          </p>
        </div>

        <div className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.16em] text-[#646A7A]">
          @{DESIGNER_PROFILE.handle} · Published {DESIGNER_PROFILE.published}
        </div>
      </div>
    );
  }

  if (spread.type === 'contact') {
    return (
      <div
        className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-3"
        style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
      >
        <span className={`font-mono text-[11px] ${subtle}`}>{spread.leftNum}</span>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9A7400] mb-2">
            Designed by {DESIGNER_PROFILE.handle}
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[0.94] text-[#141416]">
            Thank <em className="italic">You.</em>
          </h2>
          <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#4C5364] max-w-sm">
            Have a project in mind? Let&rsquo;s create something meaningful together.
          </p>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#646A7A]">
          {DESIGNER_PROFILE.location} · Portfolio {DESIGNER_PROFILE.year}
        </div>
      </div>
    );
  }

  if (spread.type === 'cover') {
    return (
      <div
        className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between"
        style={{ backgroundColor: book.spineColor, color: book.spineTextColor }}
      >
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em] opacity-80">
          <span>VOL. {book.indexLabel}</span>
          <span>{DESIGNER_PROFILE.year}</span>
        </div>

        <div>
          <h2 className="font-serif italic text-4xl sm:text-5xl lg:text-6xl leading-[0.94]">
            {book.title}
          </h2>
          <p className="mt-3 text-xs sm:text-sm opacity-82">{book.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {book.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest border border-current/35"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // Project left page: full-bleed art plate
  const { project } = spread;
  return (
    <div
      className="w-full h-full p-6 sm:p-8 flex flex-col"
      style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className={`font-mono text-[11px] ${subtle}`}>{spread.leftNum}</span>
        <span className={`font-mono text-[10px] uppercase tracking-[0.16em] ${subtle}`}>
          {project.category}
        </span>
      </div>
      <div className="flex-1 min-h-0">
        <ProjectArtPlate
          project={project}
          dark={dark}
          onExpand={() => onOpenProject(project)}
        />
      </div>
    </div>
  );
}

/** Right page of any spread */
export function BookRightPage({
  spread,
  onOpenProject,
  onNext,
}: {
  spread: SpreadEntry;
  onOpenProject: (project: ProjectItem) => void;
  onNext: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const { book } = spread;
  const dark = Boolean(book.spreadDark);
  const subtle = dark ? 'text-white/55' : 'text-[#646A7A]';
  const body = dark ? 'text-white/84' : 'text-[#2D3342]';
  const rule = dark ? 'border-white/12' : 'border-[#14171F]/10';

  const copyEmail = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(DESIGNER_PROFILE.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore permission failure
    }
  };

  if (spread.type === 'about') {
    return (
      <div
        className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-3"
        style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
      >
        <div className="flex justify-end">
          <span className={`font-mono text-[11px] ${subtle}`}>{spread.rightNum}</span>
        </div>

        <div className="space-y-4 my-auto">
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9A7400] mb-3">
              Education
            </h3>
            <ul className="space-y-3">
              {DESIGNER_PROFILE.education.map((edu) => (
                <li
                  key={edu.institution}
                  className="flex items-baseline justify-between gap-3 border-b border-[#14171F]/10 pb-2.5"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[#14171F]">
                      {edu.credential}
                    </div>
                    <div className="text-xs text-[#646A7A]">{edu.institution}</div>
                  </div>
                  <span className="font-mono text-[10px] text-[#646A7A] shrink-0">
                    {edu.period}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9A7400] mb-2.5">
              Skills
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {DESIGNER_PROFILE.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#ECEAE4] text-[#1D2230]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9A7400] mb-2.5">
              Software
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {DESIGNER_PROFILE.software.map((sw) => (
                <div
                  key={sw.code}
                  className="flex items-center gap-2.5 p-2.5 rounded-[9px] bg-white border border-[#14171F]/8"
                >
                  <span
                    className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] font-mono text-xs font-semibold text-white shrink-0"
                    style={{ backgroundColor: sw.color }}
                  >
                    {sw.code}
                  </span>
                  <span className="text-xs font-medium text-[#14171F] leading-tight">
                    {sw.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="h-2" />
      </div>
    );
  }

  if (spread.type === 'contact') {
    return (
      <div
        className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-3"
        style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
      >
        <div className="flex justify-end">
          <span className={`font-mono text-[11px] ${subtle}`}>{spread.rightNum}</span>
        </div>

        <div className="space-y-2.5 my-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between gap-2 p-4 rounded-[12px] bg-white border border-[#14171F]/10 shadow-sm">
            <a
              href={`mailto:${DESIGNER_PROFILE.contact.email}`}
              className="flex items-center gap-3 min-w-0"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#fbc001]/25 text-[#141416] shrink-0">
                <Mail size={16} />
              </span>
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#646A7A]">
                  Email
                </div>
                <div className="text-sm font-semibold text-[#14171F] truncate">
                  {DESIGNER_PROFILE.contact.email}
                </div>
              </div>
            </a>
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-mono font-medium bg-[#ECEAE4] hover:bg-[#14171F] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <a
            href={`tel:${DESIGNER_PROFILE.contact.phone}`}
            className="flex items-center justify-between p-4 rounded-[12px] bg-white border border-[#141416]/10 hover:border-[#fbc001] transition-colors shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#1F4E46]/12 text-[#1F4E46]">
                <Phone size={16} />
              </span>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#646A7A]">
                  Phone
                </div>
                <div className="text-sm font-semibold text-[#14171F]">
                  +91 {DESIGNER_PROFILE.contact.phone}
                </div>
              </div>
            </div>
            <ArrowUpRight size={15} className="text-[#646A7A]" />
          </a>

          <a
            href={DESIGNER_PROFILE.contact.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-4 rounded-[12px] bg-white border border-[#14171F]/10 hover:border-[#BD573B] transition-colors shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#BD573B]/12 text-[#BD573B]">
                <Instagram size={16} />
              </span>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-[#646A7A]">
                  Instagram
                </div>
                <div className="text-sm font-semibold text-[#14171F]">
                  {DESIGNER_PROFILE.contact.instagramHandle}
                </div>
              </div>
            </div>
            <ArrowUpRight size={15} className="text-[#646A7A]" />
          </a>

          <a
            href={DESIGNER_PROFILE.contact.behanceUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-4 rounded-[12px] bg-[#141416] text-white hover:bg-[#2B2512] transition-colors shadow-sm"
          >
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/60">
                Original Portfolio
              </div>
              <div className="text-sm font-semibold">
                Behance — Graphic Design Portfolio 2026
              </div>
            </div>
            <ArrowUpRight size={16} className="text-[#fbc001]" />
          </a>
        </div>

        <div className="h-2" />
      </div>
    );
  }

  if (spread.type === 'cover') {
    return (
      <div
        className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-3"
        style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
      >
        <div className="flex items-center justify-between">
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] ${subtle}`}>
            Index
          </span>
          <span className={`font-mono text-[11px] ${subtle}`}>{spread.rightNum}</span>
        </div>

        <ul className="my-auto">
          {book.projects.map((p, idx) => (
            <li
              key={p.id}
              className={`py-2.5 flex items-baseline justify-between gap-3 border-b ${rule}`}
            >
              <div className="flex items-baseline gap-3.5 min-w-0">
                <span className={`font-mono text-[11px] ${subtle}`}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-sm sm:text-[15px] font-medium truncate">
                  {p.title}
                </span>
              </div>
              <span className={`font-mono text-[10px] shrink-0 ${subtle}`}>
                {p.year}
              </span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="inline-flex items-center gap-2 w-fit font-mono text-[11px] uppercase tracking-[0.16em] hover:opacity-70 transition-opacity cursor-pointer"
        >
          Turn page <ArrowUpRight size={14} />
        </button>
      </div>
    );
  }

  // Project right page
  const { project } = spread;
  return (
    <div
      className="w-full h-full p-5 sm:p-7 lg:p-9 flex flex-col justify-between gap-2.5"
      style={{ backgroundColor: book.spreadBg, color: book.spreadInk }}
    >
      <div className="flex items-center justify-between">
        <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${subtle}`}>
          {book.indexLabel} / {book.title}
        </span>
        <span className={`font-mono text-[11px] ${subtle}`}>{spread.rightNum}</span>
      </div>

      <div className="my-auto py-1 sm:py-2">
        {project.bengaliLabel && (
          <div
            className="font-bengali text-xl sm:text-2xl font-semibold mb-1"
            style={{ color: project.accentColor }}
          >
            {project.bengaliLabel}
          </div>
        )}
        <h3 className="font-serif text-3xl sm:text-4xl leading-[0.98]">
          {project.title}
        </h3>
        <p className={`mt-2.5 text-sm font-medium ${subtle}`}>
          {project.subtitle}
        </p>

        <p className={`mt-5 text-[13.5px] sm:text-sm leading-relaxed ${body}`}>
          {project.description}
        </p>

        <ul className="mt-5 space-y-1.5">
          {project.details.map((item) => (
            <li
              key={item}
              className={`flex items-start gap-2.5 text-xs sm:text-[13px] ${body}`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: project.accentColor }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider ${
                dark ? 'bg-white/10 text-white/85' : 'bg-black/6 text-[#252A36]'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div
        className={`pt-4 border-t flex items-center justify-between gap-3 ${rule}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onOpenProject(project)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-70 transition-opacity cursor-pointer"
          >
            Inspect <Maximize2 size={12} />
          </button>
          {project.caseStudyUrl && (
            <a
              href={project.caseStudyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium opacity-75 hover:opacity-100 transition-opacity"
            >
              Behance Case Study <ArrowUpRight size={13} />
            </a>
          )}
        </div>
        <span className={`font-mono text-[10px] ${subtle}`}>{project.year}</span>
      </div>
    </div>
  );
}

import React, { useRef } from 'react';
import { CalendarCheck } from 'lucide-react';

/**
 * Unified Architectural UI Primitives for the Civil Engineering University («دانشگاه عمران»)
 * Ensures every Faculty Hub, Portal Section, and Lesson shares ONE cohesive visual soul,
 * typographic rhythm, hairline-bordered surface language, and touch-first mobile navigation.
 */

export interface UniversityHubShellProps {
  id?: string;
  dir?: 'rtl' | 'ltr';
  ariaLabel?: string;
  className?: string;
  children: React.ReactNode;
}

export const UniversityHubShell: React.FC<UniversityHubShellProps> = ({
  id,
  dir,
  ariaLabel,
  className = '',
  children,
}) => (
  <section
    id={id}
    dir={dir}
    aria-label={ariaLabel}
    className={`min-w-0 scroll-mt-20 uni-panel p-4 sm:p-6 lg:p-7 space-y-6 ${className}`}
  >
    {children}
  </section>
);

export interface UniversityHubHeaderProps {
  code?: string;
  kickerLabel: React.ReactNode;
  reviewDate?: string;
  reviewLabel?: string;
  metaSummary?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  actions?: React.ReactNode;
  sideSlot?: React.ReactNode;
}

export const UniversityHubHeader: React.FC<UniversityHubHeaderProps> = ({
  code,
  kickerLabel,
  reviewDate,
  reviewLabel,
  metaSummary,
  title,
  description,
  actions,
  sideSlot,
}) => (
  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b uni-divider">
    <div className="space-y-2 min-w-0 max-w-3xl">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 uni-kicker">
        {code && (
          <>
            <span dir="ltr" className="uni-kicker-code inline-block">
              {code}
            </span>
            <span aria-hidden="true" className="opacity-50">·</span>
          </>
        )}
        <span className="font-semibold text-[#173B59] dark:text-[#E1AE5F]">
          {kickerLabel}
        </span>
        {reviewDate && (
          <>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="inline-flex items-center gap-1">
              <CalendarCheck className="w-3.5 h-3.5 text-[#D49A42] shrink-0" />
              <span>
                {reviewLabel ? `${reviewLabel}: ` : ''}
                <span dir="ltr" className="font-mono-tabular font-semibold text-[#173B59] dark:text-[#E6EDF3]">
                  {reviewDate}
                </span>
              </span>
            </span>
          </>
        )}
        {metaSummary && (
          <>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-mono-tabular">{metaSummary}</span>
          </>
        )}
      </div>

      <h2 className="uni-h2">{title}</h2>
      <p className="uni-lead">{description}</p>
    </div>

    {sideSlot ? (
      <div className="shrink-0 w-full lg:w-auto">{sideSlot}</div>
    ) : actions ? (
      <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
    ) : null}
  </div>
);

export interface UniversityTabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

export interface UniversityTabBarProps<T extends string> {
  tabs: readonly UniversityTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  isRtl?: boolean;
  idPrefix?: string;
  className?: string;
}

export function UniversityTabBar<T extends string>({
  tabs,
  activeId,
  onChange,
  ariaLabel,
  isRtl = true,
  idPrefix = 'uni-tab',
  className = '',
}: UniversityTabBarProps<T>) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = tabs.findIndex((t) => t.id === activeId);
    if (idx < 0) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + (isRtl ? -1 : 1) + tabs.length) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx + (isRtl ? 1 : -1) + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = tabs.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      const target = tabs[nextIdx];
      onChange(target.id);
      btnRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`uni-tab-strip no-scrollbar ${className}`}
    >
      {tabs.map((tab, idx) => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            id={`${idPrefix}-${tab.id}`}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            role="tab"
            type="button"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={`uni-tab-btn ${isActive ? 'uni-tab-btn-active' : 'uni-tab-btn-idle'}`}
          >
            {tab.icon && (
              <span className={isActive ? 'text-[#ECC789]' : 'text-[#647783] dark:text-[#94A8B6]'}>
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && (
              <span
                className={`font-mono-tabular text-[11px] ${
                  isActive ? 'text-[#ECC789]' : 'text-[#647783] dark:text-[#94A8B6]'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export interface UniversityFilterOption<T extends string> {
  id: T;
  label: React.ReactNode;
}

export interface UniversityFilterStripProps<T extends string> {
  options: readonly UniversityFilterOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function UniversityFilterStrip<T extends string>({
  options,
  activeId,
  onChange,
  ariaLabel,
  className = '',
}: UniversityFilterStripProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = activeId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`ios-tab-press min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              active
                ? 'bg-[#173B59] border-[#173B59] text-white dark:bg-[#1B466A] dark:border-[#E1AE5F]/50'
                : 'bg-white dark:bg-[#0B1722] border-[#647783]/22 dark:border-[#243B4E] text-[#46555F] dark:text-[#CBD6DF] hover:border-[#D49A42]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export interface UniversityPageHeaderProps {
  breadcrumb?: React.ReactNode;
  kicker?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const UniversityPageHeader: React.FC<UniversityPageHeaderProps> = ({
  breadcrumb,
  kicker,
  title,
  description,
  actions,
  children,
  className = '',
}) => (
  <section className={`uni-panel p-4 sm:p-6 space-y-4 ${className}`}>
    {breadcrumb && (
      <div className="uni-kicker flex flex-wrap items-center justify-between gap-2 pb-3 border-b uni-divider">
        {breadcrumb}
      </div>
    )}

    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
      <div className="space-y-1.5 min-w-0 max-w-3xl">
        {kicker && <div className="uni-kicker">{kicker}</div>}
        <h1 className="uni-h1">{title}</h1>
        {description && <p className="uni-lead">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 w-full lg:w-auto">
          {actions}
        </div>
      )}
    </div>

    {children}
  </section>
);


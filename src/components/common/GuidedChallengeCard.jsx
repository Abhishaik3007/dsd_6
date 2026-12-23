import React, { useId } from 'react';
import { X } from 'lucide-react';

/** Compact floating challenge surface shared by hands-on labs. */
export const GuidedChallengeCard = ({
  eyebrow = 'FIELD NOTE · 01',
  title,
  description,
  step = 1,
  steps = ['Predict', 'Test', 'Explain'],
  dark = false,
  topOffset = 84,
  placement = 'top-right',
  bottomOffset = 76,
  leftOffset = 20,
  expanded = false,
  onDismiss,
  children
}) => {
  const panelId = useId();
  const currentStep = step > steps.length ? 'Complete' : steps[Math.max(0, step - 1)];

  return (
    <section aria-label="Guided learning challenge" className={`pointer-events-none fixed z-[100] ${placement.endsWith('left') ? 'left-3 sm:left-5' : 'right-3 sm:right-5'}`} style={{ top: placement.startsWith('top') ? `${topOffset}px` : undefined, bottom: placement.startsWith('bottom') ? `${bottomOffset}px` : undefined, width: expanded ? 'min(640px, calc(100vw - 24px))' : 'min(420px, calc(100vw - 24px))', ...(placement.endsWith('left') ? { left: `${leftOffset}px` } : {}) }}>
      <div className={`pointer-events-auto relative ${placement.endsWith('left') ? 'mr-auto' : 'ml-auto'} overflow-hidden rounded-xl border transition-colors ${dark ? 'border-white/10 bg-[#152238] text-[#f6f3eb] shadow-2xl shadow-black/35' : 'border-[#203247]/12 bg-[#fbf9f4] text-[#203247] shadow-xl shadow-[#203247]/15'}`}>
        <div className={`pointer-events-none absolute inset-0 ${dark ? 'bg-grid-paper-dark' : 'bg-grid-paper'} opacity-[.18]`} />
        <div className="relative flex min-h-10 items-center gap-2 px-2.5 sm:px-3">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#f09a7d] shadow-[0_0_0_3px_rgba(240,154,125,.12)]" />
          <span className={`hidden font-mono text-[9px] font-bold uppercase tracking-[.16em] sm:inline ${dark ? 'text-[#a9c5c0]' : 'text-[#347f7a]'}`}>{eyebrow}</span>
          <span className={`hidden h-4 w-px sm:block ${dark ? 'bg-white/10' : 'bg-[#203247]/10'}`} />
          <span className="min-w-0 flex-1 truncate font-display text-sm font-bold tracking-[-.02em] sm:text-base">{title}</span>
          <span className={`hidden rounded-full border px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-wide md:inline-flex ${dark ? 'border-white/10 text-slate-300' : 'border-[#203247]/10 text-[#647895]'}`}>{currentStep}</span>
          <span className={`hidden rounded-full px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-wide sm:inline ${dark ? 'bg-white/[.06] text-slate-300' : 'bg-[#203247]/[.04] text-[#718092]'}`}>Use top bar</span>
          {onDismiss && <button type="button" onClick={onDismiss} aria-label="Dismiss challenge" title="Dismiss challenge" className={`shrink-0 rounded-full p-1.5 transition-colors ${dark ? 'text-slate-400 hover:bg-white/10 hover:text-white' : 'text-[#718092] hover:bg-[#203247]/5 hover:text-[#203247]'}`}><X size={13} /></button>}
        </div>

        {expanded && <div id={panelId} className={`relative flex flex-col gap-2 border-t p-2.5 sm:p-3 ${dark ? 'border-white/10' : 'border-[#203247]/8'}`} style={{ maxHeight: `calc(100vh - ${placement.startsWith('top') ? topOffset + 56 : bottomOffset + 56}px)`, overflowY: 'auto' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className={`min-w-0 flex-1 text-[11px] leading-4 ${dark ? 'text-slate-300' : 'text-[#647895]'}`}>{description}</p>
            <ol className="flex shrink-0 flex-wrap gap-1" aria-label="Challenge steps">
              {steps.map((label, index) => {
                const active = index + 1 === step;
                const complete = index + 1 < step;
                return <li key={label} className={`rounded-full border px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-wide ${active ? dark ? 'border-teal-300/25 bg-teal-300/10 text-teal-200' : 'border-[#347f7a]/30 bg-[#347f7a]/10 text-[#347f7a]' : complete ? dark ? 'border-teal-300/15 bg-teal-300/5 text-teal-200/75' : 'border-[#347f7a]/15 bg-[#347f7a]/5 text-[#347f7a]/75' : dark ? 'border-white/10 text-slate-400' : 'border-[#203247]/10 text-[#8793a0]'}`}>{complete ? '✓ ' : `${String(index + 1).padStart(2, '0')} `}{label}</li>;
              })}
            </ol>
          </div>
          <div className={`min-w-0 rounded-xl border p-3 ${dark ? 'border-white/10 bg-[#0d1726]/70' : 'border-[#203247]/10 bg-white/85'}`}>
            {children}
          </div>
        </div>}
      </div>
    </section>
  );
};

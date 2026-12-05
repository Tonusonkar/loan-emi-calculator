import React from 'react';
import { RotateCcw, Copy, Check, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  onReset: () => void;
  onCopySummary: () => void;
  copied: boolean;
  isDefault: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onReset,
  onCopySummary,
  copied,
  isDefault,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0A0E17]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 via-emerald-500/10 to-slate-900 ring-1 ring-emerald-500/35 shadow-lg shadow-emerald-950/40">
            <svg
              className="h-5 w-5 text-emerald-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 20h18" />
              <path d="M5 20V9.5L12 5l7 4.5V20" />
              <path d="M9.5 14h5" />
              <path d="M9.5 11h5" />
              <path d="M12 11v6.5" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-50">
                Fin<span className="text-emerald-400">Vault</span>
              </span>
              <span className="hidden rounded-md border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-300 uppercase sm:inline-block">
                EMI Desk
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Precision Loan Repayment &amp; Amortization Planner · INR (₹)
            </p>
          </div>
        </div>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 md:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Reducing Balance · ₹ INR</span>
          </div>

          <button
            type="button"
            onClick={onCopySummary}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-slate-600 hover:bg-slate-800 hover:text-white active:scale-[0.98]"
            title="Copy formatted EMI summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden sm:inline">Copy Summary</span>
                <span className="sm:hidden">Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all active:scale-[0.98] ${
              isDefault
                ? 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400/60 hover:bg-emerald-500/20'
            }`}
            title="Reset calculator to default values"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
};

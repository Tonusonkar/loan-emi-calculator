import React from 'react';
import { Home, Car, Wallet, Sparkles } from 'lucide-react';
import { EmiInputs, LOAN_PRESETS, LoanPreset } from '../utils/emiCalculator';

interface LoanPresetsProps {
  currentInputs: EmiInputs;
  onSelectPreset: (preset: LoanPreset) => void;
}

const PRESET_ICONS: Record<string, React.ReactNode> = {
  'home-loan': <Home className="h-3.5 w-3.5" />,
  'car-loan': <Car className="h-3.5 w-3.5" />,
  'personal-loan': <Wallet className="h-3.5 w-3.5" />,
  'no-cost-emi': <Sparkles className="h-3.5 w-3.5" />,
};

export const LoanPresets: React.FC<LoanPresetsProps> = ({ currentInputs, onSelectPreset }) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
        Quick Scenarios
      </span>
      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">
        {LOAN_PRESETS.map((preset) => {
          const isActive =
            Math.round(currentInputs.principal) === preset.principal &&
            Math.abs(currentInputs.annualRate - preset.annualRate) < 0.001 &&
            currentInputs.tenureValue === preset.tenureValue &&
            currentInputs.tenureUnit === preset.tenureUnit;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all duration-150 active:scale-[0.98] sm:justify-start ${
                isActive
                  ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-200 shadow-sm shadow-emerald-950/50'
                  : 'border-slate-800/90 bg-[#111827]/90 text-slate-300 hover:border-slate-700 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800/90 text-slate-400 group-hover:bg-slate-700 group-hover:text-emerald-300'
                }`}
              >
                {PRESET_ICONS[preset.id]}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold">{preset.label}</span>
                  {preset.badge && (
                    <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                      {preset.badge}
                    </span>
                  )}
                </div>
                <p className="font-mono-num truncate text-[10px] text-slate-400">
                  {preset.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

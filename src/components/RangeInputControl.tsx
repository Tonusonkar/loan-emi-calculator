import React from 'react';
import { AlertCircle } from 'lucide-react';

interface RangeInputControlProps {
  id: string;
  label: string;
  valueRaw: string;
  numericValue: number;
  onInputChange: (raw: string) => void;
  onInputBlur?: () => void;
  onSliderChange: (val: number) => void;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  prefix?: string;
  suffix?: string;
  helperBadge?: string;
  error?: string;
  scaleLabels: string[];
  headerRight?: React.ReactNode;
  inputMode?: 'numeric' | 'decimal';
  quickChips?: { label: string; value: number }[];
  onQuickChipSelect?: (value: number) => void;
}

export const RangeInputControl: React.FC<RangeInputControlProps> = ({
  id,
  label,
  valueRaw,
  numericValue,
  onInputChange,
  onInputBlur,
  onSliderChange,
  sliderMin,
  sliderMax,
  sliderStep,
  prefix,
  suffix,
  helperBadge,
  error,
  scaleLabels,
  headerRight,
  inputMode = 'decimal',
  quickChips,
  onQuickChipSelect,
}) => {
  const clampedSliderVal = Number.isFinite(numericValue)
    ? Math.min(sliderMax, Math.max(sliderMin, numericValue))
    : sliderMin;

  const progressPercent =
    sliderMax > sliderMin
      ? ((clampedSliderVal - sliderMin) / (sliderMax - sliderMin)) * 100
      : 0;

  return (
    <div className="space-y-3">
      {/* Top Row: Label + Numeric Input / Accessory */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-col gap-0.5">
          <label
            htmlFor={id}
            className="text-sm font-semibold tracking-tight text-slate-200"
          >
            {label}
          </label>
          {helperBadge && !error && (
            <span className="font-mono-num text-[11px] font-medium text-emerald-400/90">
              {helperBadge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {headerRight}
          <div
            className={`relative flex items-center rounded-xl border bg-[#0B1220] px-3 py-2 transition-all duration-150 ${
              error
                ? 'border-rose-500/70 ring-2 ring-rose-500/20'
                : 'border-slate-700/80 focus-within:border-emerald-500/80 focus-within:ring-2 focus-within:ring-emerald-500/20 hover:border-slate-600'
            }`}
          >
            {prefix && (
              <span className="mr-1.5 select-none text-sm font-semibold text-emerald-400">
                {prefix}
              </span>
            )}
            <input
              id={id}
              type="text"
              inputMode={inputMode}
              value={valueRaw}
              onChange={(e) => onInputChange(e.target.value)}
              onBlur={onInputBlur}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              className="font-mono-num w-28 bg-transparent text-right text-base font-semibold text-slate-50 outline-none placeholder:text-slate-600 sm:w-32"
              autoComplete="off"
            />
            {suffix && (
              <span className="ml-1.5 select-none text-xs font-semibold text-slate-400">
                {suffix}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Range Slider Track */}
      <div className="pt-1">
        <input
          type="range"
          aria-label={`${label} slider`}
          min={sliderMin}
          max={sliderMax}
          step={sliderStep}
          value={clampedSliderVal}
          onChange={(e) => onSliderChange(parseFloat(e.target.value))}
          className="fintech-slider"
          style={{
            background: `linear-gradient(to right, #10B981 0%, #34D399 ${progressPercent}%, #1E293B ${progressPercent}%, #1E293B 100%)`,
          }}
        />
        <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
          {scaleLabels.map((lbl, idx) => (
            <span key={idx} className="font-mono-num">
              {lbl}
            </span>
          ))}
        </div>
      </div>

      {/* Optional Quick Selection Chips */}
      {quickChips && onQuickChipSelect && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {quickChips.map((chip) => {
            const isSelected = Math.abs(numericValue - chip.value) < 0.001;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => onQuickChipSelect(chip.value)}
                className={`font-mono-num cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all active:scale-95 ${
                  isSelected
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Inline Validation Error */}
      {error && (
        <div
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

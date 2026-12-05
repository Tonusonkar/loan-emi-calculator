import React from 'react';
import { SlidersHorizontal, RotateCcw, Info } from 'lucide-react';
import {
  EmiInputs,
  INPUT_LIMITS,
  TenureUnit,
  ValidationErrors,
  formatINRWords,
} from '../utils/emiCalculator';
import { RangeInputControl } from './RangeInputControl';

interface CalculatorInputsProps {
  inputs: EmiInputs;
  principalRaw: string;
  rateRaw: string;
  tenureRaw: string;
  errors: ValidationErrors;
  onPrincipalInputChange: (raw: string) => void;
  onPrincipalBlur: () => void;
  onPrincipalSliderChange: (val: number) => void;
  onRateInputChange: (raw: string) => void;
  onRateBlur: () => void;
  onRateSliderChange: (val: number) => void;
  onTenureInputChange: (raw: string) => void;
  onTenureBlur: () => void;
  onTenureSliderChange: (val: number) => void;
  onTenureUnitChange: (unit: TenureUnit) => void;
  onReset: () => void;
}

const AMOUNT_CHIPS = [
  { label: '₹5L', value: 500000 },
  { label: '₹10L', value: 1000000 },
  { label: '₹25L', value: 2500000 },
  { label: '₹50L', value: 5000000 },
  { label: '₹1Cr', value: 10000000 },
  { label: '₹2Cr', value: 20000000 },
];

const RATE_CHIPS = [
  { label: '0% (No-Cost)', value: 0 },
  { label: '8.5%', value: 8.5 },
  { label: '9.5%', value: 9.5 },
  { label: '11.5%', value: 11.5 },
  { label: '14%', value: 14 },
];

export const CalculatorInputs: React.FC<CalculatorInputsProps> = ({
  inputs,
  principalRaw,
  rateRaw,
  tenureRaw,
  errors,
  onPrincipalInputChange,
  onPrincipalBlur,
  onPrincipalSliderChange,
  onRateInputChange,
  onRateBlur,
  onRateSliderChange,
  onTenureInputChange,
  onTenureBlur,
  onTenureSliderChange,
  onTenureUnitChange,
  onReset,
}) => {
  const isYears = inputs.tenureUnit === 'years';

  const totalMonthsEquivalent = isYears
    ? Math.round(inputs.tenureValue * 12)
    : Math.round(inputs.tenureValue);

  const tenureHelper =
    !errors.tenure && totalMonthsEquivalent > 0
      ? isYears
        ? `${totalMonthsEquivalent} Monthly Installments`
        : `${(totalMonthsEquivalent / 12).toFixed(totalMonthsEquivalent % 12 === 0 ? 0 : 1)} Years Equivalent`
      : undefined;

  return (
    <section
      aria-label="Loan parameters"
      className="fintech-card flex flex-col justify-between rounded-2xl p-5 sm:p-7"
    >
      <div>
        {/* Card Header */}
        <div className="mb-6 flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-400 ring-1 ring-emerald-500/25">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-100">
                Loan Parameters
              </h2>
              <p className="text-xs text-slate-400">
                Adjust sliders or enter exact figures in INR
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* Inputs Stack */}
        <div className="space-y-7">
          {/* 1. Loan Amount in INR */}
          <RangeInputControl
            id="loan-amount-input"
            label="Loan Amount"
            valueRaw={principalRaw}
            numericValue={inputs.principal}
            onInputChange={onPrincipalInputChange}
            onInputBlur={onPrincipalBlur}
            onSliderChange={onPrincipalSliderChange}
            sliderMin={INPUT_LIMITS.principal.sliderMin}
            sliderMax={INPUT_LIMITS.principal.sliderMax}
            sliderStep={INPUT_LIMITS.principal.step}
            prefix="₹"
            helperBadge={
              !errors.principal && inputs.principal > 0
                ? formatINRWords(inputs.principal)
                : undefined
            }
            error={errors.principal}
            scaleLabels={['₹10K', '₹1Cr', '₹2.5Cr', '₹5Cr']}
            inputMode="numeric"
            quickChips={AMOUNT_CHIPS}
            onQuickChipSelect={onPrincipalSliderChange}
          />

          <div className="h-px bg-slate-800/70" />

          {/* 2. Annual Interest Rate */}
          <RangeInputControl
            id="interest-rate-input"
            label="Annual Interest Rate"
            valueRaw={rateRaw}
            numericValue={inputs.annualRate}
            onInputChange={onRateInputChange}
            onInputBlur={onRateBlur}
            onSliderChange={onRateSliderChange}
            sliderMin={INPUT_LIMITS.annualRate.sliderMin}
            sliderMax={INPUT_LIMITS.annualRate.sliderMax}
            sliderStep={INPUT_LIMITS.annualRate.step}
            suffix="% p.a."
            helperBadge={
              !errors.annualRate
                ? inputs.annualRate === 0
                  ? 'Zero-Interest · No-Cost EMI Mode'
                  : `${(inputs.annualRate / 12).toFixed(3)}% Monthly Effective Rate`
                : undefined
            }
            error={errors.annualRate}
            scaleLabels={['0%', '10%', '20%', '30%']}
            inputMode="decimal"
            quickChips={RATE_CHIPS}
            onQuickChipSelect={onRateSliderChange}
          />

          <div className="h-px bg-slate-800/70" />

          {/* 3. Loan Tenure (Years / Months Toggle) */}
          <RangeInputControl
            id="loan-tenure-input"
            label="Loan Tenure"
            valueRaw={tenureRaw}
            numericValue={inputs.tenureValue}
            onInputChange={onTenureInputChange}
            onInputBlur={onTenureBlur}
            onSliderChange={onTenureSliderChange}
            sliderMin={
              isYears
                ? INPUT_LIMITS.tenureYears.sliderMin
                : INPUT_LIMITS.tenureMonths.sliderMin
            }
            sliderMax={
              isYears
                ? INPUT_LIMITS.tenureYears.sliderMax
                : INPUT_LIMITS.tenureMonths.sliderMax
            }
            sliderStep={
              isYears ? INPUT_LIMITS.tenureYears.step : INPUT_LIMITS.tenureMonths.step
            }
            suffix={isYears ? 'Yrs' : 'Mos'}
            helperBadge={tenureHelper}
            error={errors.tenure}
            scaleLabels={
              isYears ? ['1 Yr', '10 Yrs', '20 Yrs', '30 Yrs'] : ['1 Mo', '120 Mo', '240 Mo', '360 Mo']
            }
            inputMode={isYears ? 'decimal' : 'numeric'}
            headerRight={
              <div
                role="group"
                aria-label="Loan tenure unit"
                className="inline-flex rounded-xl border border-slate-800 bg-[#0B1220] p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onTenureUnitChange('years')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    isYears
                      ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-900/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  onClick={() => onTenureUnitChange('months')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    !isYears
                      ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-900/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Months
                </button>
              </div>
            }
          />
        </div>
      </div>

      {/* Subtle Formula Footnote */}
      <div className="mt-7 flex items-start gap-2.5 rounded-xl border border-slate-800/80 bg-[#0B1220]/70 px-3.5 py-3 text-xs text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/80" />
        <p className="leading-relaxed">
          Calculated using the standard reducing-balance formula{' '}
          <span className="font-mono-num text-slate-300">
            EMI = [P × r × (1+r)ⁿ] / [(1+r)ⁿ − 1]
          </span>
          . Supports <span className="text-emerald-300">0% interest</span> directly via equal monthly principal division.
        </p>
      </div>
    </section>
  );
};

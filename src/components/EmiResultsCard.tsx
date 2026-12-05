import React from 'react';
import { Sparkles, IndianRupee, Percent, Layers, AlertTriangle } from 'lucide-react';
import { EmiResult, formatINR } from '../utils/emiCalculator';
import { PrincipalInterestChart } from './PrincipalInterestChart';

interface EmiResultsCardProps {
  result: EmiResult;
  hasErrors: boolean;
}

export const EmiResultsCard: React.FC<EmiResultsCardProps> = ({ result, hasErrors }) => {
  return (
    <section aria-label="EMI calculation results" className="flex flex-col gap-5">
      {/* Primary Hero Monthly EMI Card */}
      <div className="fintech-card relative overflow-hidden rounded-2xl p-5 sm:p-7">
        {/* Subtle Ambient Emerald Top Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-emerald-500/12 blur-3xl"
        />

        {/* Top Label & Status Pill */}
        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Monthly EMI Payable
            </span>
          </div>

          {hasErrors ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              <AlertTriangle className="h-3 w-3" />
              Check Inputs
            </span>
          ) : result.isZeroInterest ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3 w-3" />
              0% No-Cost EMI
            </span>
          ) : (
            <span className="font-mono-num rounded-full border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300">
              {result.totalMonths} {result.totalMonths === 1 ? 'Month' : 'Months'}
            </span>
          )}
        </div>

        {/* Hero EMI Figure */}
        <div className="relative mt-3 flex items-baseline gap-2">
          <p
            aria-live="polite"
            className="font-mono-num text-4xl font-extrabold tracking-tight text-white transition-all duration-200 sm:text-5xl"
          >
            {formatINR(result.monthlyEmi)}
          </p>
          <span className="text-sm font-medium text-slate-400">/ month</span>
        </div>

        {/* Horizontal Stacked Principal vs Interest Ratio Bar */}
        <div className="relative mt-6">
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span className="text-emerald-400">
              Principal {result.principalPercentage.toFixed(1)}%
            </span>
            <span className="text-sky-400">
              Interest {result.interestPercentage.toFixed(1)}%
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
            <div
              className="h-full rounded-l-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500 ease-out"
              style={{
                width: `${result.principalPercentage}%`,
                borderRadius: result.interestPercentage === 0 ? '9999px' : undefined,
              }}
            />
            {result.interestPercentage > 0 && (
              <div
                className="h-full rounded-r-full bg-gradient-to-r from-sky-500 to-sky-400 transition-all duration-500 ease-out"
                style={{ width: `${result.interestPercentage}%` }}
              />
            )}
          </div>
        </div>

        {/* 3-Up Key Financial Metrics */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Principal Amount */}
          <div className="fintech-tile rounded-xl p-3.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wide uppercase">
                Principal
              </span>
              <IndianRupee className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <p className="font-mono-num mt-2 text-base font-bold text-slate-50 sm:text-[15px] xl:text-base">
              {formatINR(result.principalAmount)}
            </p>
          </div>

          {/* Total Interest Payable */}
          <div className="fintech-tile rounded-xl p-3.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wide uppercase">
                Total Interest
              </span>
              <Percent className="h-3.5 w-3.5 text-sky-400" />
            </div>
            <p className="font-mono-num mt-2 text-base font-bold text-sky-300 sm:text-[15px] xl:text-base">
              {formatINR(result.totalInterest)}
            </p>
          </div>

          {/* Total Loan Payment */}
          <div className="fintech-tile rounded-xl border-emerald-500/20 bg-emerald-950/15 p-3.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold tracking-wide uppercase">
                Total Payment
              </span>
              <Layers className="h-3.5 w-3.5 text-emerald-300" />
            </div>
            <p className="font-mono-num mt-2 text-base font-bold text-emerald-300 sm:text-[15px] xl:text-base">
              {formatINR(result.totalPayment)}
            </p>
          </div>
        </div>
      </div>

      {/* Principal vs Interest Visual Breakdown Card */}
      <div className="fintech-card rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-slate-100">
              Principal vs. Interest Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              Hover or focus a segment to inspect exact distribution
            </p>
          </div>
        </div>
        <PrincipalInterestChart result={result} />
      </div>
    </section>
  );
};

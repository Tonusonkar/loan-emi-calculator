import React, { useState } from 'react';
import { EmiResult, formatINR, formatINRCompact } from '../utils/emiCalculator';

interface PrincipalInterestChartProps {
  result: EmiResult;
}

type SegmentKey = 'principal' | 'interest' | null;

export const PrincipalInterestChart: React.FC<PrincipalInterestChartProps> = ({ result }) => {
  const [activeSegment, setActiveSegment] = useState<SegmentKey>(null);

  const size = 216;
  const strokeWidth = 22;
  const center = size / 2;
  const radius = center - strokeWidth / 2 - 6;
  const circumference = 2 * Math.PI * radius;

  const principalRatio = result.isValid ? result.principalPercentage / 100 : 1;
  const interestRatio = result.isValid ? result.interestPercentage / 100 : 0;

  // Small subtle visual gap only when both segments are visible
  const hasBothSegments = principalRatio > 0.005 && interestRatio > 0.005;
  const gapPx = hasBothSegments ? 4 : 0;

  const principalArc = Math.max(0, principalRatio * circumference - gapPx);
  const interestArc = Math.max(0, interestRatio * circumference - gapPx);

  const principalOffset = 0;
  const interestOffset = -(principalRatio * circumference);

  const centerTitle =
    activeSegment === 'principal'
      ? 'Principal Amount'
      : activeSegment === 'interest'
      ? 'Total Interest'
      : 'Total Payable';

  const centerPrimary =
    activeSegment === 'principal'
      ? formatINRCompact(result.principalAmount)
      : activeSegment === 'interest'
      ? formatINRCompact(result.totalInterest)
      : formatINRCompact(result.totalPayment);

  const centerSubtext =
    activeSegment === 'principal'
      ? `${result.principalPercentage.toFixed(1)}% of total`
      : activeSegment === 'interest'
      ? `${result.interestPercentage.toFixed(1)}% of total`
      : `${result.totalMonths} installments`;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
      {/* SVG Interactive Donut */}
      <div className="relative flex shrink-0 items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          role="img"
          aria-label={`Principal vs Interest chart: Principal ${result.principalPercentage.toFixed(
            1
          )}%, Interest ${result.interestPercentage.toFixed(1)}%`}
        >
          <defs>
            <linearGradient id="principalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="interestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>

          {/* Background Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#1E293B"
            strokeWidth={strokeWidth}
          />

          {/* Principal Arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#principalGrad)"
            strokeWidth={activeSegment === 'principal' ? strokeWidth + 3 : strokeWidth}
            strokeDasharray={`${principalArc} ${circumference}`}
            strokeDashoffset={principalOffset}
            strokeLinecap="butt"
            transform={`rotate(-90 ${center} ${center})`}
            onMouseEnter={() => setActiveSegment('principal')}
            onMouseLeave={() => setActiveSegment(null)}
            className="cursor-pointer transition-all duration-500 ease-out"
            style={{
              opacity: activeSegment === 'interest' ? 0.35 : 1,
              filter:
                activeSegment === 'principal'
                  ? 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.45))'
                  : 'none',
            }}
          />

          {/* Interest Arc */}
          {interestRatio > 0 && (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="url(#interestGrad)"
              strokeWidth={activeSegment === 'interest' ? strokeWidth + 3 : strokeWidth}
              strokeDasharray={`${interestArc} ${circumference}`}
              strokeDashoffset={interestOffset}
              strokeLinecap="butt"
              transform={`rotate(-90 ${center} ${center})`}
              onMouseEnter={() => setActiveSegment('interest')}
              onMouseLeave={() => setActiveSegment(null)}
              className="cursor-pointer transition-all duration-500 ease-out"
              style={{
                opacity: activeSegment === 'principal' ? 0.35 : 1,
                filter:
                  activeSegment === 'interest'
                    ? 'drop-shadow(0 0 10px rgba(56, 189, 248, 0.45))'
                    : 'none',
              }}
            />
          )}
        </svg>

        {/* Donut Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="text-[11px] font-medium tracking-wide text-slate-400">
            {centerTitle}
          </span>
          <span className="font-mono-num mt-0.5 text-lg font-bold tracking-tight text-slate-50">
            {centerPrimary}
          </span>
          <span
            className={`font-mono-num mt-0.5 text-[11px] font-medium ${
              activeSegment === 'interest'
                ? 'text-sky-400'
                : activeSegment === 'principal'
                ? 'text-emerald-400'
                : 'text-slate-400'
            }`}
          >
            {centerSubtext}
          </span>
        </div>
      </div>

      {/* Interactive Legend Cards */}
      <div className="flex w-full flex-1 flex-col gap-3">
        <button
          type="button"
          onMouseEnter={() => setActiveSegment('principal')}
          onMouseLeave={() => setActiveSegment(null)}
          onFocus={() => setActiveSegment('principal')}
          onBlur={() => setActiveSegment(null)}
          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
            activeSegment === 'principal'
              ? 'border-emerald-500/50 bg-emerald-500/10'
              : 'border-slate-800/90 bg-[#0B1220]/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 shrink-0 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            <div>
              <p className="text-xs font-semibold text-slate-200">Principal Amount</p>
              <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
                {result.principalPercentage.toFixed(1)}% share
              </p>
            </div>
          </div>
          <span className="font-mono-num text-sm font-bold text-slate-50">
            {formatINR(result.principalAmount)}
          </span>
        </button>

        <button
          type="button"
          onMouseEnter={() => setActiveSegment('interest')}
          onMouseLeave={() => setActiveSegment(null)}
          onFocus={() => setActiveSegment('interest')}
          onBlur={() => setActiveSegment(null)}
          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
            activeSegment === 'interest'
              ? 'border-sky-500/50 bg-sky-500/10'
              : 'border-slate-800/90 bg-[#0B1220]/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 shrink-0 rounded-full bg-sky-400 shadow-sm shadow-sky-400/50" />
            <div>
              <p className="text-xs font-semibold text-slate-200">Total Interest</p>
              <p className="font-mono-num mt-0.5 text-[11px] text-slate-400">
                {result.interestPercentage.toFixed(1)}% share
              </p>
            </div>
          </div>
          <span className="font-mono-num text-sm font-bold text-sky-300">
            {formatINR(result.totalInterest)}
          </span>
        </button>

        {/* Interest Cost Ratio Pill */}
        <div className="flex items-center justify-between rounded-xl border border-slate-800/60 bg-slate-900/40 px-3.5 py-2.5 text-xs">
          <span className="text-slate-400">Interest-to-Principal Cost</span>
          <span
            className={`font-mono-num font-semibold ${
              result.isZeroInterest ? 'text-emerald-400' : 'text-slate-200'
            }`}
          >
            {result.isZeroInterest
              ? '0.0% (Interest Free)'
              : `+${result.interestToPrincipalRatio.toFixed(1)}%`}
          </span>
        </div>
      </div>
    </div>
  );
};

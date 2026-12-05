import React, { useState } from 'react';
import {
  BarChart3,
  Table2,
  Download,
  ChevronDown,
  ChevronRight,
  CalendarRange,
} from 'lucide-react';
import {
  EmiInputs,
  EmiResult,
  YearlyAmortizationRow,
  exportScheduleToCSV,
  formatINR,
  formatINRCompact,
} from '../utils/emiCalculator';

interface AmortizationSectionProps {
  schedule: YearlyAmortizationRow[];
  inputs: EmiInputs;
  result: EmiResult;
}

export const AmortizationSection: React.FC<AmortizationSectionProps> = ({
  schedule,
  inputs,
  result,
}) => {
  const [activeTab, setActiveTab] = useState<'chart' | 'table'>('chart');
  const [expandedYears, setExpandedYears] = useState<Record<number, boolean>>({});
  const [hoveredYear, setHoveredYear] = useState<YearlyAmortizationRow | null>(null);

  if (!result.isValid || schedule.length === 0) {
    return null;
  }

  const toggleYear = (yearNumber: number) => {
    setExpandedYears((prev) => ({
      ...prev,
      [yearNumber]: !prev[yearNumber],
    }));
  };

  const maxYearlyPayment = Math.max(...schedule.map((y) => y.totalPaid), 1);

  const inspectedYear = hoveredYear ?? schedule[0];

  return (
    <section
      aria-label="Repayment schedule and analytics"
      className="fintech-card overflow-hidden rounded-2xl"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-slate-800/80 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/12 text-sky-400 ring-1 ring-sky-500/25">
            <CalendarRange className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-100">
              Repayment Schedule &amp; Yearly Trajectory
            </h2>
            <p className="text-xs text-slate-400">
              {schedule.length} {schedule.length === 1 ? 'Year' : 'Years'} · {result.totalMonths}{' '}
              Monthly Installments
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label="Repayment view mode"
            className="inline-flex rounded-xl border border-slate-800 bg-[#0B1220] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'chart'}
              onClick={() => setActiveTab('chart')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'chart'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Yearly Chart
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'table'}
              onClick={() => setActiveTab('table')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'table'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Amortization Table
            </button>
          </div>

          {/* Export CSV Action */}
          <button
            type="button"
            onClick={() => exportScheduleToCSV(schedule, inputs, result)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-all hover:border-emerald-500/40 hover:bg-slate-800 hover:text-emerald-300 active:scale-[0.98]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Tab 1: Interactive Yearly Stacked Bar Chart */}
      {activeTab === 'chart' && (
        <div className="p-5 sm:p-6">
          {/* Active Year Live Summary Strip */}
          {inspectedYear && (
            <div className="mb-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-800/80 bg-[#0B1220]/90 p-3.5 sm:grid-cols-5">
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                  Selected Period
                </span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-slate-100">
                  Year {inspectedYear.yearNumber}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    ({inspectedYear.calendarYear})
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-emerald-400/90 uppercase">
                  Principal Paid
                </span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-emerald-300">
                  {formatINR(inspectedYear.principalPaid)}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-sky-400/90 uppercase">
                  Interest Paid
                </span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-sky-300">
                  {formatINR(inspectedYear.interestPaid)}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                  Closing Balance
                </span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-slate-200">
                  {formatINR(inspectedYear.closingBalance)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <span className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                  Loan Paid Off
                </span>
                <p className="font-mono-num mt-0.5 text-sm font-bold text-emerald-400">
                  {inspectedYear.cumulativePaidPercent.toFixed(1)}%
                </p>
              </div>
            </div>
          )}

          {/* Stacked Bar Chart Container */}
          <div className="overflow-x-auto pb-2">
            <div
              className="flex h-60 items-end gap-1.5 sm:gap-2"
              style={{
                minWidth: schedule.length > 15 ? `${schedule.length * 32}px` : '100%',
              }}
            >
              {schedule.map((row) => {
                const totalHeightPct = Math.max(6, (row.totalPaid / maxYearlyPayment) * 100);
                const principalSharePct =
                  row.totalPaid > 0 ? (row.principalPaid / row.totalPaid) * 100 : 100;
                const interestSharePct = 100 - principalSharePct;
                const isSelected = inspectedYear?.yearNumber === row.yearNumber;

                return (
                  <button
                    key={row.yearNumber}
                    type="button"
                    onMouseEnter={() => setHoveredYear(row)}
                    onFocus={() => setHoveredYear(row)}
                    onClick={() => setHoveredYear(row)}
                    aria-label={`Year ${row.yearNumber}: Principal ${formatINR(
                      row.principalPaid
                    )}, Interest ${formatINR(row.interestPaid)}`}
                    className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end outline-none"
                  >
                    <div
                      className={`flex w-full max-w-[38px] flex-col justify-end overflow-hidden rounded-t-md transition-all duration-300 ${
                        isSelected
                          ? 'ring-2 ring-emerald-400/70 ring-offset-2 ring-offset-[#111827]'
                          : 'opacity-85 group-hover:opacity-100'
                      }`}
                      style={{ height: `${totalHeightPct}%` }}
                    >
                      {/* Interest Segment (Top) */}
                      {interestSharePct > 0 && (
                        <div
                          className="w-full bg-gradient-to-b from-sky-400 to-sky-500 transition-all duration-300"
                          style={{ height: `${interestSharePct}%` }}
                        />
                      )}
                      {/* Principal Segment (Bottom) */}
                      <div
                        className="w-full bg-gradient-to-b from-emerald-400 to-emerald-600 transition-all duration-300"
                        style={{ height: `${principalSharePct}%` }}
                      />
                    </div>
                    <span
                      className={`font-mono-num mt-2 text-[10px] font-medium transition-colors ${
                        isSelected ? 'text-emerald-300' : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    >
                      Y{row.yearNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chart Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/70 pt-3.5 text-xs text-slate-400">
            <div className="flex items-center gap-5">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                <span>Principal Component</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
                <span>Interest Component</span>
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Hover or tap any year bar to inspect exact yearly outflow
            </span>
          </div>
        </div>
      )}

      {/* Tab 2: Expandable Year-by-Year & Month-by-Month Amortization Table */}
      {activeTab === 'table' && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0B1220]/90 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <th className="py-3.5 pr-3 pl-5">Year / Period</th>
                <th className="px-3 py-3.5 text-right">Principal Paid</th>
                <th className="px-3 py-3.5 text-right">Interest Paid</th>
                <th className="px-3 py-3.5 text-right">Total Payment</th>
                <th className="px-3 py-3.5 text-right">Closing Balance</th>
                <th className="py-3.5 pr-5 pl-3 text-right">Loan Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {schedule.map((yearRow) => {
                const isExpanded = Boolean(expandedYears[yearRow.yearNumber]);
                return (
                  <React.Fragment key={yearRow.yearNumber}>
                    {/* Yearly Summary Row */}
                    <tr
                      onClick={() => toggleYear(yearRow.yearNumber)}
                      className="cursor-pointer transition-colors hover:bg-slate-800/45"
                    >
                      <td className="py-3.5 pr-3 pl-5 font-semibold text-slate-100">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-800 text-slate-400">
                            {isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5" />
                            )}
                          </span>
                          <span>Year {yearRow.yearNumber}</span>
                          <span className="font-mono-num text-[11px] font-normal text-slate-500">
                            ({yearRow.calendarYear})
                          </span>
                        </div>
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-right font-semibold text-emerald-300">
                        {formatINR(yearRow.principalPaid)}
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-right font-semibold text-sky-300">
                        {formatINR(yearRow.interestPaid)}
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-right font-semibold text-slate-100">
                        {formatINR(yearRow.totalPaid)}
                      </td>
                      <td className="font-mono-num px-3 py-3.5 text-right text-slate-300">
                        {formatINR(yearRow.closingBalance)}
                      </td>
                      <td className="py-3.5 pr-5 pl-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-emerald-400"
                              style={{ width: `${yearRow.cumulativePaidPercent}%` }}
                            />
                          </div>
                          <span className="font-mono-num w-11 text-right font-medium text-slate-300">
                            {yearRow.cumulativePaidPercent.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded Monthly Breakdown Rows */}
                    {isExpanded &&
                      yearRow.months.map((m) => (
                        <tr
                          key={m.monthIndex}
                          className="bg-[#0B1220]/70 text-[11px] text-slate-400"
                        >
                          <td className="py-2.5 pr-3 pl-12">
                            <span className="font-mono-num text-slate-500">#{m.monthIndex}</span>
                            <span className="ml-2 text-slate-300">{m.monthLabel}</span>
                          </td>
                          <td className="font-mono-num px-3 py-2.5 text-right text-emerald-400/90">
                            {formatINR(m.principalPaid)}
                          </td>
                          <td className="font-mono-num px-3 py-2.5 text-right text-sky-400/90">
                            {formatINR(m.interestPaid)}
                          </td>
                          <td className="font-mono-num px-3 py-2.5 text-right text-slate-300">
                            {formatINR(m.emi)}
                          </td>
                          <td className="font-mono-num px-3 py-2.5 text-right text-slate-400">
                            {formatINR(m.closingBalance)}
                          </td>
                          <td className="font-mono-num py-2.5 pr-5 pl-3 text-right text-slate-400">
                            {m.cumulativePaidPercent.toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-700/80 bg-[#0B1220] font-bold text-slate-100">
                <td className="py-3.5 pr-3 pl-5">Grand Total ({result.totalMonths} Mos)</td>
                <td className="font-mono-num px-3 py-3.5 text-right text-emerald-400">
                  {formatINR(result.principalAmount)}
                </td>
                <td className="font-mono-num px-3 py-3.5 text-right text-sky-400">
                  {formatINR(result.totalInterest)}
                </td>
                <td className="font-mono-num px-3 py-3.5 text-right text-white">
                  {formatINR(result.totalPayment)}
                </td>
                <td className="font-mono-num px-3 py-3.5 text-right text-slate-400">₹0</td>
                <td className="font-mono-num py-3.5 pr-5 pl-3 text-right text-emerald-400">
                  100.0%
                </td>
              </tr>
            </tfoot>
          </table>
          <div className="flex items-center justify-between border-t border-slate-800/70 bg-[#0B1220]/50 px-5 py-3 text-[11px] text-slate-500">
            <span>Click any year row to expand monthly installment details.</span>
            <span className="font-mono-num">
              Total Outflow: {formatINRCompact(result.totalPayment)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};

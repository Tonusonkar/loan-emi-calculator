import { useMemo, useState, useCallback } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_INPUTS,
  EmiInputs,
  INPUT_LIMITS,
  LoanPreset,
  TenureUnit,
  calculateEMI,
  formatINR,
  formatIndianNumber,
  generateAmortizationSchedule,
  validateEmiInputs,
} from './utils/emiCalculator';
import { Header } from './components/Header';
import { LoanPresets } from './components/LoanPresets';
import { CalculatorInputs } from './components/CalculatorInputs';
import { EmiResultsCard } from './components/EmiResultsCard';
import { AmortizationSection } from './components/AmortizationSection';

export default function App() {
  const [inputs, setInputs] = useState<EmiInputs>(DEFAULT_INPUTS);

  // Raw string representations allow natural typing without cursor jumping
  const [principalRaw, setPrincipalRaw] = useState<string>(
    formatIndianNumber(DEFAULT_INPUTS.principal)
  );
  const [rateRaw, setRateRaw] = useState<string>(String(DEFAULT_INPUTS.annualRate));
  const [tenureRaw, setTenureRaw] = useState<string>(String(DEFAULT_INPUTS.tenureValue));

  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  // Live validation
  const errors = useMemo(
    () => validateEmiInputs(principalRaw, rateRaw, tenureRaw, inputs.tenureUnit),
    [principalRaw, rateRaw, tenureRaw, inputs.tenureUnit]
  );

  const hasErrors = Boolean(errors.principal || errors.annualRate || errors.tenure);

  // Real-time EMI Calculation
  const result = useMemo(() => calculateEMI(inputs), [inputs]);

  // Real-time Yearly & Monthly Amortization Schedule
  const schedule = useMemo(() => generateAmortizationSchedule(inputs), [inputs]);

  const isDefault =
    inputs.principal === DEFAULT_INPUTS.principal &&
    inputs.annualRate === DEFAULT_INPUTS.annualRate &&
    inputs.tenureValue === DEFAULT_INPUTS.tenureValue &&
    inputs.tenureUnit === DEFAULT_INPUTS.tenureUnit &&
    !hasErrors;

  // --- Loan Amount Handlers ---
  const handlePrincipalInputChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9,]/g, '');
    setPrincipalRaw(cleaned);

    const parsed = parseFloat(cleaned.replace(/,/g, ''));
    if (
      !Number.isNaN(parsed) &&
      parsed >= INPUT_LIMITS.principal.min &&
      parsed <= INPUT_LIMITS.principal.max
    ) {
      setInputs((prev) => ({ ...prev, principal: parsed }));
    }
  };

  const handlePrincipalBlur = () => {
    const parsed = parseFloat(principalRaw.replace(/,/g, ''));
    if (
      !Number.isNaN(parsed) &&
      parsed >= INPUT_LIMITS.principal.min &&
      parsed <= INPUT_LIMITS.principal.max
    ) {
      setPrincipalRaw(formatIndianNumber(parsed));
    }
  };

  const handlePrincipalSliderChange = (val: number) => {
    setInputs((prev) => ({ ...prev, principal: val }));
    setPrincipalRaw(formatIndianNumber(val));
  };

  // --- Interest Rate Handlers ---
  const handleRateInputChange = (raw: string) => {
    // Allow digits and at most one decimal point
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
    setRateRaw(normalized);

    const parsed = parseFloat(normalized);
    if (
      !Number.isNaN(parsed) &&
      parsed >= INPUT_LIMITS.annualRate.min &&
      parsed <= INPUT_LIMITS.annualRate.max
    ) {
      setInputs((prev) => ({ ...prev, annualRate: parsed }));
    }
  };

  const handleRateBlur = () => {
    const parsed = parseFloat(rateRaw);
    if (
      !Number.isNaN(parsed) &&
      parsed >= INPUT_LIMITS.annualRate.min &&
      parsed <= INPUT_LIMITS.annualRate.max
    ) {
      setRateRaw(String(Number(parsed.toFixed(2))));
    }
  };

  const handleRateSliderChange = (val: number) => {
    const rounded = Number(val.toFixed(2));
    setInputs((prev) => ({ ...prev, annualRate: rounded }));
    setRateRaw(String(rounded));
  };

  // --- Loan Tenure Handlers ---
  const handleTenureInputChange = (raw: string) => {
    const allowedPattern = inputs.tenureUnit === 'years' ? /[^0-9.]/g : /[^0-9]/g;
    const cleaned = raw.replace(allowedPattern, '');
    const parts = cleaned.split('.');
    const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
    setTenureRaw(normalized);

    const parsed = parseFloat(normalized);
    if (Number.isNaN(parsed)) return;

    if (inputs.tenureUnit === 'years') {
      const months = Math.round(parsed * 12);
      if (parsed > 0 && months >= 1 && parsed <= INPUT_LIMITS.tenureYears.max) {
        setInputs((prev) => ({ ...prev, tenureValue: parsed }));
      }
    } else {
      if (
        Number.isInteger(parsed) &&
        parsed >= INPUT_LIMITS.tenureMonths.min &&
        parsed <= INPUT_LIMITS.tenureMonths.max
      ) {
        setInputs((prev) => ({ ...prev, tenureValue: parsed }));
      }
    }
  };

  const handleTenureBlur = () => {
    const parsed = parseFloat(tenureRaw);
    if (Number.isNaN(parsed)) return;
    if (inputs.tenureUnit === 'years' && parsed > 0 && parsed <= INPUT_LIMITS.tenureYears.max) {
      setTenureRaw(String(Number(parsed.toFixed(2))));
    } else if (
      inputs.tenureUnit === 'months' &&
      parsed >= INPUT_LIMITS.tenureMonths.min &&
      parsed <= INPUT_LIMITS.tenureMonths.max
    ) {
      setTenureRaw(String(Math.round(parsed)));
    }
  };

  const handleTenureSliderChange = (val: number) => {
    setInputs((prev) => ({ ...prev, tenureValue: val }));
    setTenureRaw(String(val));
  };

  const handleTenureUnitChange = (newUnit: TenureUnit) => {
    if (newUnit === inputs.tenureUnit) return;

    if (newUnit === 'months') {
      const convertedMonths = Math.max(
        INPUT_LIMITS.tenureMonths.min,
        Math.min(INPUT_LIMITS.tenureMonths.max, Math.round(inputs.tenureValue * 12))
      );
      setInputs((prev) => ({
        ...prev,
        tenureUnit: 'months',
        tenureValue: convertedMonths,
      }));
      setTenureRaw(String(convertedMonths));
    } else {
      const rawYears = inputs.tenureValue / 12;
      const convertedYears = Number(
        Math.max(0.5, Math.min(INPUT_LIMITS.tenureYears.max, rawYears)).toFixed(
          inputs.tenureValue % 12 === 0 ? 0 : 1
        )
      );
      setInputs((prev) => ({
        ...prev,
        tenureUnit: 'years',
        tenureValue: convertedYears,
      }));
      setTenureRaw(String(convertedYears));
    }
  };

  // --- Preset & Reset Handlers ---
  const handleSelectPreset = (preset: LoanPreset) => {
    setInputs({
      principal: preset.principal,
      annualRate: preset.annualRate,
      tenureValue: preset.tenureValue,
      tenureUnit: preset.tenureUnit,
    });
    setPrincipalRaw(formatIndianNumber(preset.principal));
    setRateRaw(String(preset.annualRate));
    setTenureRaw(String(preset.tenureValue));
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setPrincipalRaw(formatIndianNumber(DEFAULT_INPUTS.principal));
    setRateRaw(String(DEFAULT_INPUTS.annualRate));
    setTenureRaw(String(DEFAULT_INPUTS.tenureValue));
    showToast('Calculator reset to defaults');
  };

  const handleCopySummary = async () => {
    const summaryText = [
      `FinVault Loan EMI Summary`,
      `─────────────────────────`,
      `Loan Amount: ${formatINR(result.principalAmount)}`,
      `Interest Rate: ${inputs.annualRate}% p.a.${result.isZeroInterest ? ' (No-Cost EMI)' : ''}`,
      `Loan Tenure: ${inputs.tenureValue} ${inputs.tenureUnit === 'years' ? 'Years' : 'Months'} (${result.totalMonths} EMIs)`,
      `Monthly EMI: ${formatINR(result.monthlyEmi)}`,
      `Total Interest Payable: ${formatINR(result.totalInterest)}`,
      `Total Loan Payment: ${formatINR(result.totalPayment)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      showToast('EMI summary copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Unable to access clipboard');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0E17] text-slate-50">
      <Header
        onReset={handleReset}
        onCopySummary={handleCopySummary}
        copied={copied}
        isDefault={isDefault}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-14 sm:px-6 lg:px-8 lg:pt-8">
        {/* Page Title & Quick Presets Row */}
        <div className="animate-fade-up mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Loan EMI Calculator
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Plan your monthly installments, interest outlay, and payoff timeline in Indian Rupees.
            </p>
          </div>
          <LoanPresets currentInputs={inputs} onSelectPreset={handleSelectPreset} />
        </div>

        {/* Core 12-Column Asymmetric Fintech Dashboard Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Loan Inputs (7 cols on desktop) */}
          <div className="animate-fade-up-delay-1 lg:col-span-7">
            <CalculatorInputs
              inputs={inputs}
              principalRaw={principalRaw}
              rateRaw={rateRaw}
              tenureRaw={tenureRaw}
              errors={errors}
              onPrincipalInputChange={handlePrincipalInputChange}
              onPrincipalBlur={handlePrincipalBlur}
              onPrincipalSliderChange={handlePrincipalSliderChange}
              onRateInputChange={handleRateInputChange}
              onRateBlur={handleRateBlur}
              onRateSliderChange={handleRateSliderChange}
              onTenureInputChange={handleTenureInputChange}
              onTenureBlur={handleTenureBlur}
              onTenureSliderChange={handleTenureSliderChange}
              onTenureUnitChange={handleTenureUnitChange}
              onReset={handleReset}
            />
          </div>

          {/* Right Column: Live EMI Hero + Metrics + Donut Chart (5 cols on desktop) */}
          <div className="animate-fade-up-delay-2 lg:col-span-5">
            <EmiResultsCard result={result} hasErrors={hasErrors} />
          </div>
        </div>

        {/* Full-Width Yearly Trajectory & Amortization Schedule */}
        <div className="animate-fade-up-delay-2 mt-6">
          <AmortizationSection schedule={schedule} inputs={inputs} result={result} />
        </div>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-800/70 bg-[#080B12]/80 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-slate-300">FinVault EMI Desk</span> · Real-time
            reducing-balance EMI engine in INR (₹)
          </p>
          <p>
            Figures are indicative estimates; actual lender schedules may vary with processing fees or rounding.
          </p>
        </div>
      </footer>

      {/* Subtle Floating Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-[#111827]/95 px-4 py-2.5 text-xs font-medium text-emerald-200 shadow-xl shadow-black/50 backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

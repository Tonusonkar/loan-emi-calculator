export type TenureUnit = 'years' | 'months';

export interface EmiInputs {
  principal: number;
  annualRate: number;
  tenureValue: number;
  tenureUnit: TenureUnit;
}

export interface ValidationErrors {
  principal?: string;
  annualRate?: string;
  tenure?: string;
}

export interface EmiResult {
  monthlyEmi: number;
  principalAmount: number;
  totalInterest: number;
  totalPayment: number;
  totalMonths: number;
  principalPercentage: number;
  interestPercentage: number;
  interestToPrincipalRatio: number;
  isZeroInterest: boolean;
  isValid: boolean;
}

export interface MonthlyAmortizationRow {
  monthIndex: number; // 1-based global month
  yearNumber: number; // 1-based loan year
  monthLabel: string; // e.g., "May 2026"
  openingBalance: number;
  emi: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
  cumulativePaidPercent: number;
}

export interface YearlyAmortizationRow {
  yearNumber: number;
  calendarYear: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  totalPaid: number;
  closingBalance: number;
  cumulativePaidPercent: number;
  months: MonthlyAmortizationRow[];
}

export interface LoanPreset {
  id: string;
  label: string;
  subtitle: string;
  principal: number;
  annualRate: number;
  tenureValue: number;
  tenureUnit: TenureUnit;
  badge?: string;
}

export const DEFAULT_INPUTS: EmiInputs = {
  principal: 2500000, // ₹25,00,000
  annualRate: 8.5, // 8.5% p.a.
  tenureValue: 20, // 20 Years
  tenureUnit: 'years',
};

export const INPUT_LIMITS = {
  principal: {
    min: 1000,
    sliderMin: 10000,
    sliderMax: 50000000, // ₹5 Crore slider ceiling
    max: 1000000000, // ₹100 Crore direct entry ceiling
    step: 10000,
  },
  annualRate: {
    min: 0,
    sliderMin: 0,
    sliderMax: 30,
    max: 50,
    step: 0.05,
  },
  tenureYears: {
    min: 0.5,
    sliderMin: 1,
    sliderMax: 30,
    max: 40,
    step: 1,
  },
  tenureMonths: {
    min: 1,
    sliderMin: 1,
    sliderMax: 360,
    max: 480,
    step: 1,
  },
};

export const LOAN_PRESETS: LoanPreset[] = [
  {
    id: 'home-loan',
    label: 'Home Loan',
    subtitle: '₹50L · 8.5% · 20Y',
    principal: 5000000,
    annualRate: 8.5,
    tenureValue: 20,
    tenureUnit: 'years',
  },
  {
    id: 'car-loan',
    label: 'Car Loan',
    subtitle: '₹12L · 9.2% · 5Y',
    principal: 1200000,
    annualRate: 9.2,
    tenureValue: 5,
    tenureUnit: 'years',
  },
  {
    id: 'personal-loan',
    label: 'Personal Loan',
    subtitle: '₹5L · 11.5% · 3Y',
    principal: 500000,
    annualRate: 11.5,
    tenureValue: 3,
    tenureUnit: 'years',
  },
  {
    id: 'no-cost-emi',
    label: 'No-Cost EMI',
    subtitle: '₹1.5L · 0% · 12M',
    principal: 150000,
    annualRate: 0,
    tenureValue: 12,
    tenureUnit: 'months',
    badge: '0% APR',
  },
];

/**
 * Validates raw user inputs and returns field-level validation messages.
 */
export function validateEmiInputs(
  principalRaw: string,
  rateRaw: string,
  tenureRaw: string,
  tenureUnit: TenureUnit
): ValidationErrors {
  const errors: ValidationErrors = {};

  const principal = parseFloat(principalRaw.replace(/,/g, ''));
  if (principalRaw.trim() === '' || Number.isNaN(principal)) {
    errors.principal = 'Enter a valid loan amount in INR.';
  } else if (principal < INPUT_LIMITS.principal.min) {
    errors.principal = `Minimum loan amount is ${formatINR(INPUT_LIMITS.principal.min)}.`;
  } else if (principal > INPUT_LIMITS.principal.max) {
    errors.principal = `Maximum supported loan amount is ${formatINRCompact(INPUT_LIMITS.principal.max)}.`;
  }

  const rate = parseFloat(rateRaw);
  if (rateRaw.trim() === '' || Number.isNaN(rate)) {
    errors.annualRate = 'Enter an annual interest rate (0% or higher).';
  } else if (rate < INPUT_LIMITS.annualRate.min) {
    errors.annualRate = 'Interest rate cannot be negative.';
  } else if (rate > INPUT_LIMITS.annualRate.max) {
    errors.annualRate = `Interest rate cannot exceed ${INPUT_LIMITS.annualRate.max}%.`;
  }

  const tenure = parseFloat(tenureRaw);
  if (tenureRaw.trim() === '' || Number.isNaN(tenure)) {
    errors.tenure = `Enter a valid tenure in ${tenureUnit}.`;
  } else if (tenureUnit === 'years') {
    const months = Math.round(tenure * 12);
    if (tenure <= 0 || months < 1) {
      errors.tenure = 'Tenure must be at least 1 month (0.1 yrs).';
    } else if (tenure > INPUT_LIMITS.tenureYears.max) {
      errors.tenure = `Maximum loan tenure is ${INPUT_LIMITS.tenureYears.max} years.`;
    }
  } else {
    if (tenure < INPUT_LIMITS.tenureMonths.min) {
      errors.tenure = 'Minimum loan tenure is 1 month.';
    } else if (!Number.isInteger(tenure)) {
      errors.tenure = 'Tenure in months should be a whole number.';
    } else if (tenure > INPUT_LIMITS.tenureMonths.max) {
      errors.tenure = `Maximum loan tenure is ${INPUT_LIMITS.tenureMonths.max} months (40 years).`;
    }
  }

  return errors;
}

/**
 * Calculates Loan EMI, Total Interest, and Total Payment.
 * Supports 0% annual interest (No-Cost EMI) safely without division by zero.
 */
export function calculateEMI(inputs: EmiInputs): EmiResult {
  const { principal, annualRate, tenureValue, tenureUnit } = inputs;
  const totalMonths =
    tenureUnit === 'years' ? Math.round(tenureValue * 12) : Math.round(tenureValue);

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(totalMonths) ||
    principal <= 0 ||
    annualRate < 0 ||
    totalMonths <= 0
  ) {
    return {
      monthlyEmi: 0,
      principalAmount: 0,
      totalInterest: 0,
      totalPayment: 0,
      totalMonths: 0,
      principalPercentage: 100,
      interestPercentage: 0,
      interestToPrincipalRatio: 0,
      isZeroInterest: false,
      isValid: false,
    };
  }

  const isZeroInterest = annualRate === 0;
  let monthlyEmi: number;
  let totalPayment: number;
  let totalInterest: number;

  if (isZeroInterest) {
    monthlyEmi = principal / totalMonths;
    totalPayment = principal;
    totalInterest = 0;
  } else {
    const monthlyRate = annualRate / 12 / 100;
    const growthFactor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyEmi = (principal * monthlyRate * growthFactor) / (growthFactor - 1);
    totalPayment = monthlyEmi * totalMonths;
    totalInterest = Math.max(0, totalPayment - principal);
  }

  const principalPercentage = totalPayment > 0 ? (principal / totalPayment) * 100 : 100;
  const interestPercentage = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;
  const interestToPrincipalRatio = principal > 0 ? (totalInterest / principal) * 100 : 0;

  return {
    monthlyEmi,
    principalAmount: principal,
    totalInterest,
    totalPayment,
    totalMonths,
    principalPercentage,
    interestPercentage,
    interestToPrincipalRatio,
    isZeroInterest,
    isValid: true,
  };
}

const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Generates a full month-by-month and year-by-year reducing balance amortization schedule.
 */
export function generateAmortizationSchedule(inputs: EmiInputs): YearlyAmortizationRow[] {
  const result = calculateEMI(inputs);
  if (!result.isValid || result.totalMonths <= 0) {
    return [];
  }

  const { principal, annualRate } = inputs;
  const { monthlyEmi, totalMonths } = result;
  const monthlyRate = annualRate / 12 / 100;

  const startDate = new Date();
  // Start EMI from next calendar month
  const startMonth = startDate.getMonth() + 1;
  const startYear = startDate.getFullYear();

  let remainingBalance = principal;
  let cumulativePrincipalPaid = 0;
  const yearlyMap = new Map<number, YearlyAmortizationRow>();

  for (let m = 1; m <= totalMonths; m++) {
    const currentDate = new Date(startYear, startMonth + m - 1, 1);
    const calYear = currentDate.getFullYear();
    const monthLabel = `${MONTH_SHORT_NAMES[currentDate.getMonth()]} ${calYear}`;
    const loanYearNumber = Math.ceil(m / 12);

    const openingBalance = remainingBalance;
    const interestPaid = annualRate === 0 ? 0 : openingBalance * monthlyRate;

    let principalPaid: number;
    let actualEmi: number;

    if (m === totalMonths) {
      principalPaid = openingBalance;
      actualEmi = principalPaid + interestPaid;
      remainingBalance = 0;
    } else {
      principalPaid = Math.min(openingBalance, monthlyEmi - interestPaid);
      actualEmi = principalPaid + interestPaid;
      remainingBalance = Math.max(0, openingBalance - principalPaid);
    }

    cumulativePrincipalPaid += principalPaid;
    const cumulativePaidPercent = Math.min(100, (cumulativePrincipalPaid / principal) * 100);

    const monthlyRow: MonthlyAmortizationRow = {
      monthIndex: m,
      yearNumber: loanYearNumber,
      monthLabel,
      openingBalance,
      emi: actualEmi,
      principalPaid,
      interestPaid,
      closingBalance: remainingBalance,
      cumulativePaidPercent,
    };

    const existingYear = yearlyMap.get(loanYearNumber);
    if (!existingYear) {
      yearlyMap.set(loanYearNumber, {
        yearNumber: loanYearNumber,
        calendarYear: calYear,
        openingBalance,
        principalPaid,
        interestPaid,
        totalPaid: actualEmi,
        closingBalance: remainingBalance,
        cumulativePaidPercent,
        months: [monthlyRow],
      });
    } else {
      existingYear.principalPaid += principalPaid;
      existingYear.interestPaid += interestPaid;
      existingYear.totalPaid += actualEmi;
      existingYear.closingBalance = remainingBalance;
      existingYear.cumulativePaidPercent = cumulativePaidPercent;
      existingYear.months.push(monthlyRow);
    }
  }

  return Array.from(yearlyMap.values());
}

/**
 * Formats a number in standard Indian Rupee format (e.g., ₹25,00,000).
 */
export function formatINR(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Math.round(value * Math.pow(10, fractionDigits)) / Math.pow(10, fractionDigits));
}

/**
 * Formats a plain number with Indian comma grouping (e.g., 25,00,000).
 */
export function formatIndianNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

/**
 * Formats large INR values into readable Indian compact notation (Lakhs / Crores).
 */
export function formatINRCompact(value: number): string {
  if (!Number.isFinite(value) || value === 0) return '₹0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs >= 10000000) {
    const crores = abs / 10000000;
    return `${sign}₹${crores >= 100 ? crores.toFixed(1) : crores.toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    const lakhs = abs / 100000;
    return `${sign}₹${lakhs >= 100 ? lakhs.toFixed(1) : lakhs.toFixed(2)} L`;
  }
  if (abs >= 1000) {
    const thousands = abs / 1000;
    return `${sign}₹${thousands.toFixed(1)} K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

/**
 * Formats compact words for helper label under principal input (e.g. "25 Lakhs", "1.50 Crores").
 */
export function formatINRWords(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '₹0';
  if (value >= 10000000) {
    const cr = value / 10000000;
    const formatted = Number.isInteger(cr) ? cr.toString() : cr.toFixed(2).replace(/\.?0+$/, '');
    return `${formatted} ${cr === 1 ? 'Crore' : 'Crores'}`;
  }
  if (value >= 100000) {
    const lakh = value / 100000;
    const formatted = Number.isInteger(lakh) ? lakh.toString() : lakh.toFixed(2).replace(/\.?0+$/, '');
    return `${formatted} ${lakh === 1 ? 'Lakh' : 'Lakhs'}`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    const formatted = Number.isInteger(k) ? k.toString() : k.toFixed(1).replace(/\.?0+$/, '');
    return `${formatted} Thousand`;
  }
  return `₹${Math.round(value)}`;
}

/**
 * Exports the full monthly amortization schedule to a downloadable CSV file.
 */
export function exportScheduleToCSV(
  schedule: YearlyAmortizationRow[],
  inputs: EmiInputs,
  result: EmiResult
): void {
  const headers = [
    'Month #',
    'Loan Year',
    'Period',
    'Opening Balance (INR)',
    'EMI (INR)',
    'Principal Paid (INR)',
    'Interest Paid (INR)',
    'Closing Balance (INR)',
    'Loan Paid (%)',
  ];

  const rows: string[] = [
    `FinVault Loan EMI Amortization Schedule`,
    `Loan Amount (INR),${Math.round(inputs.principal)}`,
    `Annual Interest Rate (%),${inputs.annualRate}`,
    `Loan Tenure,${result.totalMonths} Months`,
    `Monthly EMI (INR),${Math.round(result.monthlyEmi)}`,
    `Total Interest Payable (INR),${Math.round(result.totalInterest)}`,
    `Total Payment (INR),${Math.round(result.totalPayment)}`,
    '',
    headers.join(','),
  ];

  for (const year of schedule) {
    for (const m of year.months) {
      rows.push(
        [
          m.monthIndex,
          `Year ${m.yearNumber}`,
          m.monthLabel,
          m.openingBalance.toFixed(2),
          m.emi.toFixed(2),
          m.principalPaid.toFixed(2),
          m.interestPaid.toFixed(2),
          m.closingBalance.toFixed(2),
          `${m.cumulativePaidPercent.toFixed(2)}%`,
        ].join(',')
      );
    }
  }

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `FinVault_EMI_Schedule_${Math.round(inputs.principal)}_${inputs.annualRate}pct.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

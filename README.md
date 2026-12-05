<<<<<<< HEAD
# FinVault — Loan EMI Calculator (INR)

A premium, real-time **Loan EMI Calculator** fintech dashboard built with React, Vite, and Tailwind CSS. Designed with a dark navy institutional UI, emerald accents, tabular financial typography, interactive visualizations, and complete reducing-balance amortization schedules in Indian Rupees (`₹` INR).

## Features

- **Loan Amount in INR (`₹`)**: Real-time Indian numbering system formatting (`en-IN`, e.g., `₹25,00,000`), readable Lakhs/Crores helper display, direct numeric entry, synchronized precision range slider, and quick-select chips.
- **Annual Interest Rate (`%`)**: Supports decimal rates from `0%` to `50%` with live monthly effective rate readout.
- **Zero-Interest (`0%`) No-Cost EMI Support**: Gracefully computes `Principal / Total Months` with `₹0` total interest and displays a `0% No-Cost EMI` badge without division-by-zero errors.
- **Loan Tenure (Years / Months Toggle)**: Instant conversion between Years and Months with synchronized sliders and total installment counts.
- **Automatic Real-Time Calculation**:
  - Monthly EMI Payable
  - Principal Amount
  - Total Interest Payable
  - Total Loan Payment
  - Interest-to-Principal Cost Ratio
- **Interactive Principal vs. Interest Donut Chart**: Smooth SVG arc transitions with hover/focus segment inspection and interactive legend cards.
- **Yearly Repayment Trajectory & Amortization Schedule**:
  - Interactive stacked bar chart showing yearly Principal vs. Interest payments.
  - Expandable Year-by-Year and Month-by-Month amortization table.
  - One-click **Export CSV** download for full monthly schedules.
- **Quick Loan Scenarios**: One-click presets for Home Loan, Car Loan, Personal Loan, and 0% No-Cost EMI.
- **Input Validation, Copy Summary & Reset**: Field-level validation messages, clipboard summary export, and instant reset to defaults.
- **Responsive Layout**: Optimized for desktop, tablet, and mobile viewports.

## EMI Calculation Formula

Standard reducing-balance EMI formula:

$$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

Where:
- $P$ = Principal Loan Amount (INR)
- $r$ = Monthly Interest Rate ($\text{Annual Rate} / 12 / 100$)
- $n$ = Total Loan Tenure in Months

When Annual Interest Rate $= 0\%$:

$$\text{EMI} = \frac{P}{n}, \quad \text{Total Interest} = 0$$

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Lucide React** (icons)
- **Custom Interactive SVG Charts**

## Project Structure

```text
├── index.html
├── package.json
├── README.md
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components
    │   ├── AmortizationSection.tsx
    │   ├── CalculatorInputs.tsx
    │   ├── EmiResultsCard.tsx
    │   ├── Header.tsx
    │   ├── LoanPresets.tsx
    │   ├── PrincipalInterestChart.tsx
    │   └── RangeInputControl.tsx
    └── utils
        └── emiCalculator.ts
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   ```

4. **Preview production build**
   ```bash
   npm run preview
   ```
=======
# loan-emi-calculator
Developed a responsive Loan EMI Calculator using React.js, JavaScript, CSS3, and Vite. It calculates monthly EMI, total interest, and total repayment based on loan amount, interest rate, and tenure. Features include real-time calculations, input validation, zero-interest support, principal-interest breakdown, and a modern user-friendly interface.
>>>>>>> 3ce54105fc926ff05110f2b51c3b51cc7c7aac45

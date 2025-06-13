export interface MortgageInputs {
  loanAmount: number;
  interestRate: number;
  yearsRemaining: number;
  monthsRemaining: number;
  monthlyFee: number;
}

export interface InterestChange {
  id: number;
  year: number;
  month: number;
  newRate: number;
}

export interface ExtraDownpayment {
  id: number;
  year: number;
  month: number;
  amount: number;
}

export interface MortgageResults {
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  amortizationSchedule: AmortizationEntry[];
}

export interface AmortizationEntry {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  remainingBalance: number;
  interestRate: number;
  extraDownpayment?: number;
}

export interface YearlyAmortization {
  year: number;
  months: AmortizationEntry[];
  sumPayment: number;
  sumPrincipal: number;
  sumInterest: number;
  endBalance: number;
} 
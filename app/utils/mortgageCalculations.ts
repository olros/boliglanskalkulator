import type { MortgageInputs, InterestChange, ExtraDownpayment, MortgageResults, AmortizationEntry, YearlyAmortization } from '../types/mortgage';

export const calculateMortgage = (
  inputs: MortgageInputs,
  interestChanges: InterestChange[],
  extraDownpayments: ExtraDownpayment[],
  keepPaymentOnRateDecrease: boolean = false
): MortgageResults => {
  const totalMonths = inputs.yearsRemaining * 12 + inputs.monthsRemaining;
  const sortedChanges = [...interestChanges].sort(
    (a, b) => a.year * 12 + a.month - (b.year * 12 + b.month)
  );
  const sortedDownpayments = [...extraDownpayments].sort(
    (a, b) => a.year * 12 + a.month - (b.year * 12 + b.month)
  );
  
  let changeIdx = 0;
  let downpaymentIdx = 0;
  let currentRate = inputs.interestRate;
  let remainingBalance = inputs.loanAmount;
  let totalInterest = 0;
  const schedule: AmortizationEntry[] = [];
  let monthsLeft = totalMonths;
  let month = 1;
  
  let monthlyInterestRate = currentRate / 100 / 12;
  let payment =
    (remainingBalance * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, monthsLeft)) /
    (Math.pow(1 + monthlyInterestRate, monthsLeft) - 1);

  while (monthsLeft > 0 && remainingBalance > 0.01) {
    let rateChanged = false;
    let prevRate = currentRate;
    
    if (
      changeIdx < sortedChanges.length &&
      month === sortedChanges[changeIdx].year * 12 + sortedChanges[changeIdx].month + 1
    ) {
      currentRate = sortedChanges[changeIdx].newRate;
      monthlyInterestRate = currentRate / 100 / 12;
      if (
        !keepPaymentOnRateDecrease ||
        currentRate > prevRate ||
        month === 1
      ) {
        payment =
          (remainingBalance * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, monthsLeft)) /
          (Math.pow(1 + monthlyInterestRate, monthsLeft) - 1);
      }
      rateChanged = true;
      changeIdx++;
    }

    const interestPayment = remainingBalance * monthlyInterestRate;
    let principalPayment = payment - interestPayment;
    let extraDownpayment = 0;

    if (
      downpaymentIdx < sortedDownpayments.length &&
      month === sortedDownpayments[downpaymentIdx].year * 12 + sortedDownpayments[downpaymentIdx].month + 1
    ) {
      extraDownpayment = Math.min(sortedDownpayments[downpaymentIdx].amount, remainingBalance - principalPayment);
      remainingBalance -= extraDownpayment;
      downpaymentIdx++;
    }

    if (remainingBalance - principalPayment < 0.01) {
      principalPayment = remainingBalance;
    }

    remainingBalance -= principalPayment;
    totalInterest += interestPayment;

    schedule.push({
      month,
      payment: payment + inputs.monthlyFee,
      principal: principalPayment,
      interest: interestPayment,
      remainingBalance: Math.max(0, remainingBalance),
      interestRate: currentRate,
      ...(extraDownpayment > 0 ? { extraDownpayment } : {}),
    });

    monthsLeft--;
    month++;
    if (remainingBalance < 0.01) break;
  }

  return {
    monthlyPayment: schedule.length > 0 ? schedule[0].payment : 0,
    totalInterest,
    totalCost: inputs.loanAmount + totalInterest + (inputs.monthlyFee * schedule.length) + extraDownpayments.reduce((a, d) => a + d.amount, 0),
    amortizationSchedule: schedule,
  };
};

export const calculateBaseMortgage = (inputs: MortgageInputs): MortgageResults =>
  calculateMortgage(inputs, [], []);

export const groupByYear = (schedule: AmortizationEntry[]): YearlyAmortization[] => {
  const years: YearlyAmortization[] = [];
  let year = 0;
  let i = 0;
  
  while (i < schedule.length) {
    const months = schedule.slice(i, i + 12);
    years.push({
      year,
      months,
      sumPayment: months.reduce((a, m) => a + m.payment, 0),
      sumPrincipal: months.reduce((a, m) => a + m.principal, 0),
      sumInterest: months.reduce((a, m) => a + m.interest, 0),
      endBalance: months.length ? months[months.length - 1].remainingBalance : 0,
    });
    i += 12;
    year++;
  }
  
  return years;
}; 
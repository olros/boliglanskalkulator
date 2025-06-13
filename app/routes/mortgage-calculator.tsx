import { useState, useEffect } from "react";
import type { Route } from "./+types/mortgage-calculator";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Mortgage calculator" },
  ];
}

interface MortgageInputs {
  loanAmount: number;
  interestRate: number;
  yearsRemaining: number;
  monthsRemaining: number;
  monthlyFee: number;
}

interface MortgageResults {
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  amortizationSchedule: {
    month: number;
    payment: number;
    principal: number;
    interest: number;
    remainingBalance: number;
  }[];
}

export default function MortgageCalculator() {
  const [inputs, setInputs] = useState<MortgageInputs>({
    loanAmount: 0,
    interestRate: 0,
    yearsRemaining: 0,
    monthsRemaining: 0,
    monthlyFee: 0,
  });

  const [results, setResults] = useState<MortgageResults | null>(null);
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());

  const calculateMortgage = (inputs: MortgageInputs): MortgageResults => {
    const totalMonths = inputs.yearsRemaining * 12 + inputs.monthsRemaining;
    const monthlyInterestRate = inputs.interestRate / 100 / 12;
    
    // Calculate monthly payment using the loan amortization formula
    const monthlyPayment = 
      (inputs.loanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalMonths)) /
      (Math.pow(1 + monthlyInterestRate, totalMonths) - 1);

    const schedule: MortgageResults["amortizationSchedule"] = [];
    let remainingBalance = inputs.loanAmount;
    let totalInterest = 0;

    for (let month = 1; month <= totalMonths; month++) {
      const interestPayment = remainingBalance * monthlyInterestRate;
      const principalPayment = monthlyPayment - interestPayment;
      remainingBalance -= principalPayment;
      totalInterest += interestPayment;

      schedule.push({
        month,
        payment: monthlyPayment + inputs.monthlyFee,
        principal: principalPayment,
        interest: interestPayment,
        remainingBalance: Math.max(0, remainingBalance),
      });
    }

    return {
      monthlyPayment: monthlyPayment + inputs.monthlyFee,
      totalInterest,
      totalCost: inputs.loanAmount + totalInterest + (inputs.monthlyFee * totalMonths),
      amortizationSchedule: schedule,
    };
  };

  useEffect(() => {
    if (inputs.loanAmount > 0 && inputs.interestRate > 0 && (inputs.yearsRemaining > 0 || inputs.monthsRemaining > 0)) {
      setResults(calculateMortgage(inputs));
    }
  }, [inputs]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs(prev => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };

  const numberFormatter = new Intl.NumberFormat("nb-NO");

  // Group amortization schedule by year
  function groupByYear(schedule: MortgageResults["amortizationSchedule"]) {
    const years: {
      year: number;
      months: typeof schedule;
      sumPayment: number;
      sumPrincipal: number;
      sumInterest: number;
      endBalance: number;
    }[] = [];
    let year = 1;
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
  }

  const handleYearClick = (year: number) => {
    setExpandedYears(prev => {
      const newSet = new Set(prev);
      if (newSet.has(year)) {
        newSet.delete(year);
      } else {
        newSet.add(year);
      }
      return newSet;
    });
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Mortgage Calculator</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Loan Amount (kr)</label>
            <input
              type="number"
              name="loanAmount"
              value={inputs.loanAmount || ""}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              min="0"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Interest Rate (%)</label>
            <input
              type="number"
              name="interestRate"
              value={inputs.interestRate || ""}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              min="0"
              step="0.01"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Years Remaining</label>
              <input
                type="number"
                name="yearsRemaining"
                value={inputs.yearsRemaining || ""}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                min="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Months Remaining</label>
              <input
                type="number"
                name="monthsRemaining"
                value={inputs.monthsRemaining || ""}
                onChange={handleInputChange}
                className="w-full p-2 border rounded"
                min="0"
                max="11"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Monthly Fee (kr)</label>
            <input
              type="number"
              name="monthlyFee"
              value={inputs.monthlyFee || ""}
              onChange={handleInputChange}
              className="w-full p-2 border rounded"
              min="0"
            />
          </div>
        </div>

        {results && (
          <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Summary</h2>
            <div className="space-y-2 text-gray-800 dark:text-gray-100">
              <p><span className="font-medium">Monthly Payment:</span> {numberFormatter.format(results.monthlyPayment)} kr</p>
              <p><span className="font-medium">Total Interest:</span> {numberFormatter.format(results.totalInterest)} kr</p>
              <p><span className="font-medium">Total Cost:</span> {numberFormatter.format(results.totalCost)} kr</p>
            </div>
          </div>
        )}
      </div>

      {results && (
        <div className="overflow-x-auto">
          <h2 className="text-xl font-semibold mb-4">Amortization Schedule</h2>
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="border p-2 text-gray-900 dark:text-gray-100">Year</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Payment</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Principal</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Interest</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Remaining Balance</th>
              </tr>
            </thead>
            <tbody>
              {groupByYear(results.amortizationSchedule).map((yearRow) => (
                <>
                  <tr
                    key={"year-" + yearRow.year}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer font-semibold"
                    onClick={() => handleYearClick(yearRow.year)}
                  >
                    <td className="border p-2">{yearRow.year}</td>
                    <td className="border p-2">{numberFormatter.format(yearRow.sumPayment)} kr</td>
                    <td className="border p-2">{numberFormatter.format(yearRow.sumPrincipal)} kr</td>
                    <td className="border p-2">{numberFormatter.format(yearRow.sumInterest)} kr</td>
                    <td className="border p-2">{numberFormatter.format(yearRow.endBalance)} kr</td>
                  </tr>
                  {expandedYears.has(yearRow.year) &&
                    yearRow.months.map((row) => (
                      <tr
                        key={"year-" + yearRow.year + "-month-" + row.month}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 text-sm"
                      >
                        <td className="border p-2 pl-8">Måned {((row.month - 1) % 12) + 1}</td>
                        <td className="border p-2">{numberFormatter.format(row.payment)} kr</td>
                        <td className="border p-2">{numberFormatter.format(row.principal)} kr</td>
                        <td className="border p-2">{numberFormatter.format(row.interest)} kr</td>
                        <td className="border p-2">{numberFormatter.format(row.remainingBalance)} kr</td>
                      </tr>
                    ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
} 
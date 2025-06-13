import { useState } from "react";
import type { MortgageResults } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";
import { groupByYear } from "../utils/mortgageCalculations";

interface Props {
  results: MortgageResults;
  interestChangeMonths: Set<number>;
}

export default function AmortizationSchedule({ results, interestChangeMonths }: Props) {
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());

  const handleYearClick = (year: number) => {
    setExpandedYears((prev) => {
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
    <div className="mt-8">
      <h2 className="text-xl font-semibold text-white mb-4">Yearly Summary</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full rounded-3xl shadow text-base bg-transparent">
          <thead>
            <tr className="bg-gray-800/70 text-white text-lg">
              <th className="border-b border-cyan-700 p-4 font-semibold rounded-tl-2xl">Year</th>
              <th className="border-b border-cyan-700 p-4 font-semibold">Payment</th>
              <th className="border-b border-cyan-700 p-4 font-semibold">Principal</th>
              <th className="border-b border-cyan-700 p-4 font-semibold">Interest</th>
              <th className="border-b border-cyan-700 p-4 font-semibold rounded-tr-2xl">Remaining Balance</th>
            </tr>
          </thead>
          <tbody>
            {groupByYear(results.amortizationSchedule).map((yearRow, idx, arr) => (
              <>
                <tr
                  key={"year-" + yearRow.year}
                  className="hover:bg-gray-700 cursor-pointer font-semibold text-gray-100 text-base border-b border-cyan-700 last:border-b-0"
                  onClick={() => handleYearClick(yearRow.year)}
                >
                  <td className="p-4 border-b border-cyan-700">{yearRow.year + 1}</td>
                  <td className="p-4 border-b border-cyan-700">{formatCurrency(yearRow.sumPayment)}</td>
                  <td className="p-4 border-b border-cyan-700">{formatCurrency(yearRow.sumPrincipal)}</td>
                  <td className="p-4 border-b border-cyan-700">{formatCurrency(yearRow.sumInterest)}</td>
                  <td className="p-4 border-b border-cyan-700">{formatCurrency(yearRow.endBalance)}</td>
                </tr>
                {expandedYears.has(yearRow.year) &&
                  yearRow.months.map((row, i, arr2) => (
                    <tr
                      key={"year-" + yearRow.year + "-month-" + row.month}
                      className="hover:bg-gray-700 text-sm text-gray-300 border-b border-cyan-700 last:border-b-0"
                    >
                      <td className="p-3 pl-10 border-b border-cyan-700">
                        Month {((row.month - 1) % 12) + 1}{" "}
                        <span className="text-xs text-gray-400">({row.interestRate.toFixed(2)}%)</span>
                        {row.extraDownpayment && (
                          <span className="ml-2 text-xs text-green-400 font-semibold">
                            + Extra downpayment: {formatCurrency(row.extraDownpayment)}
                          </span>
                        )}
                        {interestChangeMonths.has(row.month) && (
                          <span className="ml-2 text-xs text-cyan-400 font-semibold">
                            Interest rate change!
                          </span>
                        )}
                      </td>
                      <td className="p-3 border-b border-cyan-700">{formatCurrency(row.payment)}</td>
                      <td className="p-3 border-b border-cyan-700">{formatCurrency(row.principal)}</td>
                      <td className="p-3 border-b border-cyan-700">{formatCurrency(row.interest)}</td>
                      <td className="p-3 border-b border-cyan-700">{formatCurrency(row.remainingBalance)}</td>
                    </tr>
                  ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
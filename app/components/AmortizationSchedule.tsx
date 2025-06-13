import { useState } from "react";
import type { MortgageResults, AmortizationEntry } from "../types/mortgage";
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
                <td className="border p-2">{formatCurrency(yearRow.sumPayment)}</td>
                <td className="border p-2">{formatCurrency(yearRow.sumPrincipal)}</td>
                <td className="border p-2">{formatCurrency(yearRow.sumInterest)}</td>
                <td className="border p-2">{formatCurrency(yearRow.endBalance)}</td>
              </tr>
              {expandedYears.has(yearRow.year) &&
                yearRow.months.map((row) => (
                  <tr
                    key={"year-" + yearRow.year + "-month-" + row.month}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800 text-sm"
                  >
                    <td className="border p-2 pl-8">
                      Måned {((row.month - 1) % 12) + 1}{" "}
                      <span className="text-xs text-gray-500">({row.interestRate.toFixed(2)}%)</span>
                      {row.extraDownpayment && (
                        <span className="ml-2 text-xs text-green-600 dark:text-green-400 font-semibold">
                          + Ekstra nedbetaling: {formatCurrency(row.extraDownpayment)}
                        </span>
                      )}
                      {interestChangeMonths.has(row.month) && (
                        <span className="ml-2 text-xs text-blue-600 dark:text-blue-400 font-semibold">
                          Renteendring!
                        </span>
                      )}
                    </td>
                    <td className="border p-2">{formatCurrency(row.payment)}</td>
                    <td className="border p-2">{formatCurrency(row.principal)}</td>
                    <td className="border p-2">{formatCurrency(row.interest)}</td>
                    <td className="border p-2">{formatCurrency(row.remainingBalance)}</td>
                  </tr>
                ))}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
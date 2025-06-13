import type { MortgageResults } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";

interface Props {
  results: MortgageResults;
}

export default function MortgageSummary({ results }: Props) {
  return (
    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Summary</h2>
      <div className="space-y-2 text-gray-800 dark:text-gray-100">
        <p>
          <span className="font-medium">Monthly Payment:</span> {formatCurrency(results.monthlyPayment)}
        </p>
        <p>
          <span className="font-medium">Total Interest:</span> {formatCurrency(results.totalInterest)}
        </p>
        <p>
          <span className="font-medium">Total Cost:</span> {formatCurrency(results.totalCost)}
        </p>
      </div>
    </div>
  );
} 
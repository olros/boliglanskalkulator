import type { MortgageResults } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";

interface Props {
  results: MortgageResults;
}

export default function MortgageSummary({ results }: Props) {
  return (
    <>
      <div className="text-gray-400 text-sm mb-1">Monthly Payment</div>
      <div className="text-3xl font-bold text-white mb-1">{formatCurrency(results.monthlyPayment)}</div>
      <div className="text-gray-400 text-sm mb-1">Total Interest</div>
      <div className="text-3xl font-bold text-white mb-1">{formatCurrency(results.totalInterest)}</div>
      <div className="text-gray-400 text-sm mb-1">Total Cost</div>
      <div className="text-3xl font-bold text-white mb-1">{formatCurrency(results.totalCost)}</div>
    </>
  );
} 
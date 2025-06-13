import { useState, useEffect } from "react";
import type { Route } from "./+types/advanced-mortgage-calculator";
import type { MortgageInputs, InterestChange, ExtraDownpayment, MortgageResults } from "../types/mortgage";
import { calculateMortgage, calculateBaseMortgage, groupByYear } from "../utils/mortgageCalculations";
import { formatCurrency } from "../utils/formatters";
import InterestRateChanges from "../components/InterestRateChanges";
import ExtraDownpayments from "../components/ExtraDownpayments";
import MortgageInputsComponent from "../components/MortgageInputs";
import MortgageSummary from "../components/MortgageSummary";
import AmortizationSchedule from "../components/AmortizationSchedule";
import Card from "../components/Card";
import LoanYearlyStackedBarChart, { type YearlyBarChartData } from "../components/LoanYearlyStackedBarChart";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Mortgage calculator" },
  ];
}

export default function AdvancedMortgageCalculator() {
  const [inputs, setInputs] = useState<MortgageInputs>({
    loanAmount: 0,
    interestRate: 0,
    yearsRemaining: 0,
    monthsRemaining: 0,
    monthlyFee: 0,
  });

  const [interestChanges, setInterestChanges] = useState<InterestChange[]>([]);
  const [extraDownpayments, setExtraDownpayments] = useState<ExtraDownpayment[]>([]);
  const [results, setResults] = useState<MortgageResults | null>(null);
  const [baseResults, setBaseResults] = useState<MortgageResults | null>(null);
  const [changeId, setChangeId] = useState(1);
  const [downpaymentId, setDownpaymentId] = useState(1);
  const [keepPaymentOnRateDecrease, setKeepPaymentOnRateDecrease] = useState(false);

  // Calculate mortgage when inputs change
  useEffect(() => {
    if (
      inputs.loanAmount > 0 &&
      inputs.interestRate > 0 &&
      (inputs.yearsRemaining > 0 || inputs.monthsRemaining > 0)
    ) {
      setResults(calculateMortgage(inputs, interestChanges, extraDownpayments, keepPaymentOnRateDecrease));
      setBaseResults(calculateBaseMortgage(inputs));
    }
  }, [inputs, interestChanges, extraDownpayments, keepPaymentOnRateDecrease]);

  // Interest change handlers
  const handleChangeAdded = (change: InterestChange) => {
    setInterestChanges((prev) => [...prev, { ...change, id: changeId }]);
    setChangeId((id) => id + 1);
  };

  const handleChangeUpdated = (change: InterestChange) => {
    setInterestChanges((prev) =>
      prev.map((c) => (c.id === change.id ? change : c))
    );
  };

  const handleChangeDeleted = (id: number) => {
    setInterestChanges((prev) => prev.filter((c) => c.id !== id));
  };

  // Extra downpayment handlers
  const handleDownpaymentAdded = (downpayment: ExtraDownpayment) => {
    setExtraDownpayments((prev) => [...prev, { ...downpayment, id: downpaymentId }]);
    setDownpaymentId((id) => id + 1);
  };

  const handleDownpaymentUpdated = (downpayment: ExtraDownpayment) => {
    setExtraDownpayments((prev) =>
      prev.map((d) => (d.id === downpayment.id ? downpayment : d))
    );
  };

  const handleDownpaymentDeleted = (id: number) => {
    setExtraDownpayments((prev) => prev.filter((d) => d.id !== id));
  };

  // Helper: get months where interest rate changes
  const interestChangeMonths = new Set(
    interestChanges.map(c => c.year * 12 + c.month + 1)
  );

  return (
    <div className="min-h-screen bg-[#17222A] px-2 pt-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_3fr] gap-8">
          {/* Left column: Forms */}
          <div>
            <Card className="mb-8">
              <h2 className="text-2xl font-semibold text-white mb-4">Mortgage Size</h2>
              <MortgageInputsComponent
                inputs={inputs}
                onInputChange={(name: string, value: number) => setInputs(prev => ({ ...prev, [name]: value }))}
              />
            </Card>
            <Card className="mb-8">
              <InterestRateChanges
                interestChanges={interestChanges}
                onChangeAdded={handleChangeAdded}
                onChangeUpdated={handleChangeUpdated}
                onChangeDeleted={handleChangeDeleted}
                keepPaymentOnRateDecrease={keepPaymentOnRateDecrease}
                onKeepPaymentChange={setKeepPaymentOnRateDecrease}
                interestDifference={results && baseResults ? results.totalInterest - baseResults.totalInterest : undefined}
              />
            </Card>
            <Card className="mb-8">
              <ExtraDownpayments
                extraDownpayments={extraDownpayments}
                onDownpaymentAdded={handleDownpaymentAdded}
                onDownpaymentUpdated={handleDownpaymentUpdated}
                onDownpaymentDeleted={handleDownpaymentDeleted}
              />
            </Card>
          </div>
          {/* Right column: Summaries */}
          <div>
            {results && (
              <div className="mb-10">
                <LoanYearlyStackedBarChart
                  data={groupByYear(results.amortizationSchedule).map((yearRow) => ({
                    year: (yearRow.year + 1).toString(),
                    principal: Math.round(yearRow.sumPrincipal),
                    interest: Math.round(yearRow.sumInterest),
                    remaining: Math.round(yearRow.endBalance),
                  }))}
                  height={340}
                />
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {results && <>
                <Card className="text-center flex flex-col items-center justify-center">
                  <div className="text-gray-400 text-sm mb-1">Monthly Payment</div>
                  <div className="text-3xl font-bold text-white mb-1">{formatCurrency(results.monthlyPayment)}</div>
                </Card>
                <Card className="text-center flex flex-col items-center justify-center">
                  <div className="text-gray-400 text-sm mb-1">Total Interest</div>
                  <div className="text-3xl font-bold text-white mb-1">{formatCurrency(results.totalInterest)}</div>
                </Card>
                <Card className="text-center flex flex-col items-center justify-center">
                  <div className="text-gray-400 text-sm mb-1">Total Cost</div>
                  <div className="text-3xl font-bold text-white mb-1">{formatCurrency(results.totalCost)}</div>
                </Card>
              </>}
            </div>
            {results && (
              <AmortizationSchedule
                results={results}
                interestChangeMonths={interestChangeMonths}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 
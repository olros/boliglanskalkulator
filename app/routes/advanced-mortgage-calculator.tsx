import { useState, useEffect } from "react";
import type { MortgageInputs, InterestChange, ExtraDownpayment, MortgageResults } from "../types/mortgage";
import { calculateMortgage, calculateBaseMortgage } from "../utils/mortgageCalculations";
import InterestRateChanges from "../components/InterestRateChanges";
import ExtraDownpayments from "../components/ExtraDownpayments";
import MortgageInputsComponent from "../components/MortgageInputs";
import MortgageSummary from "../components/MortgageSummary";
import AmortizationSchedule from "../components/AmortizationSchedule";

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
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Advanced Mortgage Calculator</h1>

      <InterestRateChanges
        interestChanges={interestChanges}
        onChangeAdded={handleChangeAdded}
        onChangeUpdated={handleChangeUpdated}
        onChangeDeleted={handleChangeDeleted}
        keepPaymentOnRateDecrease={keepPaymentOnRateDecrease}
        onKeepPaymentChange={setKeepPaymentOnRateDecrease}
        interestDifference={results && baseResults ? results.totalInterest - baseResults.totalInterest : undefined}
      />

      <ExtraDownpayments
        extraDownpayments={extraDownpayments}
        onDownpaymentAdded={handleDownpaymentAdded}
        onDownpaymentUpdated={handleDownpaymentUpdated}
        onDownpaymentDeleted={handleDownpaymentDeleted}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <MortgageInputsComponent
          inputs={inputs}
          onInputChange={(name: string, value: number) => setInputs(prev => ({ ...prev, [name]: value }))}
        />
        {results && <MortgageSummary results={results} />}
      </div>

      {results && (
        <AmortizationSchedule
          results={results}
          interestChangeMonths={interestChangeMonths}
        />
      )}
    </div>
  );
} 
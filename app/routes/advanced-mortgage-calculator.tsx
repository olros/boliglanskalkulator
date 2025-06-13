import { useState, useEffect } from "react";

interface MortgageInputs {
  loanAmount: number;
  interestRate: number;
  yearsRemaining: number;
  monthsRemaining: number;
  monthlyFee: number;
}

interface InterestChange {
  id: number;
  year: number;
  month: number;
  newRate: number;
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
    interestRate: number;
  }[];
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
  const [editChange, setEditChange] = useState<InterestChange | null>(null);
  const [results, setResults] = useState<MortgageResults | null>(null);
  const [baseResults, setBaseResults] = useState<MortgageResults | null>(null);
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());
  const [changeId, setChangeId] = useState(1);

  const numberFormatter = new Intl.NumberFormat("nb-NO");

  // Calculate mortgage with interest changes
  const calculateMortgage = (
    inputs: MortgageInputs,
    interestChanges: InterestChange[]
  ): MortgageResults => {
    const totalMonths = inputs.yearsRemaining * 12 + inputs.monthsRemaining;
    // Sort changes by when they take effect
    const sortedChanges = [...interestChanges].sort(
      (a, b) => a.year * 12 + a.month - (b.year * 12 + b.month)
    );
    let changeIdx = 0;
    let currentRate = inputs.interestRate;
    let remainingBalance = inputs.loanAmount;
    let totalInterest = 0;
    const schedule: MortgageResults["amortizationSchedule"] = [];
    let monthsLeft = totalMonths;
    let month = 1;
    while (monthsLeft > 0 && remainingBalance > 0.01) {
      // Check if a rate change happens this month
      if (
        changeIdx < sortedChanges.length &&
        month === sortedChanges[changeIdx].year * 12 + sortedChanges[changeIdx].month + 1
      ) {
        currentRate = sortedChanges[changeIdx].newRate;
        changeIdx++;
      }
      const monthlyInterestRate = currentRate / 100 / 12;
      // Recalculate payment for remaining period
      const payment =
        (remainingBalance * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, monthsLeft)) /
        (Math.pow(1 + monthlyInterestRate, monthsLeft) - 1);
      const interestPayment = remainingBalance * monthlyInterestRate;
      const principalPayment = payment - interestPayment;
      remainingBalance -= principalPayment;
      totalInterest += interestPayment;
      schedule.push({
        month,
        payment: payment + inputs.monthlyFee,
        principal: principalPayment,
        interest: interestPayment,
        remainingBalance: Math.max(0, remainingBalance),
        interestRate: currentRate,
      });
      monthsLeft--;
      month++;
    }
    return {
      monthlyPayment: schedule.length > 0 ? schedule[0].payment : 0,
      totalInterest,
      totalCost: inputs.loanAmount + totalInterest + (inputs.monthlyFee * schedule.length),
      amortizationSchedule: schedule,
    };
  };

  // Calculate base mortgage (no interest changes)
  const calculateBaseMortgage = (inputs: MortgageInputs) =>
    calculateMortgage(inputs, []);

  useEffect(() => {
    if (
      inputs.loanAmount > 0 &&
      inputs.interestRate > 0 &&
      (inputs.yearsRemaining > 0 || inputs.monthsRemaining > 0)
    ) {
      setResults(calculateMortgage(inputs, interestChanges));
      setBaseResults(calculateBaseMortgage(inputs));
    }
  }, [inputs, interestChanges]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInputs((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };

  // Interest change handlers
  const handleAddChange = () => {
    if (
      editChange &&
      editChange.year >= 0 &&
      editChange.month >= 0 &&
      editChange.month < 12 &&
      editChange.newRate > 0
    ) {
      if (editChange.id) {
        // Update
        setInterestChanges((prev) =>
          prev.map((c) => (c.id === editChange.id ? editChange : c))
        );
      } else {
        // Add
        setInterestChanges((prev) => [
          ...prev,
          { ...editChange, id: changeId },
        ]);
        setChangeId((id) => id + 1);
      }
      setEditChange(null);
    }
  };

  const handleEditChange = (change: InterestChange) => {
    setEditChange({ ...change });
  };

  const handleDeleteChange = (id: number) => {
    setInterestChanges((prev) => prev.filter((c) => c.id !== id));
    if (editChange && editChange.id === id) setEditChange(null);
  };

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
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Advanced Mortgage Calculator</h1>

      {/* Interest Rate Changes Section */}
      <div className="mb-8 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Interest Rate Changes</h2>
        <div className="flex flex-wrap gap-4 items-end mb-2">
          <div>
            <label className="block text-xs font-medium mb-1">Year</label>
            <input
              type="number"
              min={0}
              value={editChange ? editChange.year : ""}
              onChange={(e) =>
                setEditChange((prev) => ({
                  ...(prev || { id: 0, year: 0, month: 0, newRate: 0 }),
                  year: parseInt(e.target.value) || 0,
                }))
              }
              className="w-20 p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Month</label>
            <input
              type="number"
              min={0}
              max={11}
              value={editChange ? editChange.month : ""}
              onChange={(e) =>
                setEditChange((prev) => ({
                  ...(prev || { id: 0, year: 0, month: 0, newRate: 0 }),
                  month: parseInt(e.target.value) || 0,
                }))
              }
              className="w-20 p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">New Rate (%)</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={editChange ? editChange.newRate : ""}
              onChange={(e) =>
                setEditChange((prev) => ({
                  ...(prev || { id: 0, year: 0, month: 0, newRate: 0 }),
                  newRate: parseFloat(e.target.value) || 0,
                }))
              }
              className="w-24 p-2 border rounded"
            />
          </div>
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            onClick={handleAddChange}
            disabled={
              !editChange ||
              editChange.year < 0 ||
              editChange.month < 0 ||
              editChange.month > 11 ||
              editChange.newRate <= 0
            }
          >
            {editChange && editChange.id ? "Update" : "Add"}
          </button>
          {editChange && (
            <button
              className="ml-2 px-4 py-2 rounded border border-gray-400 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
              onClick={() => setEditChange(null)}
            >
              Cancel
            </button>
          )}
          {baseResults && results && (
            <div className="ml-8 text-sm font-medium text-gray-900 dark:text-gray-100">
              Interest difference: {numberFormatter.format(results.totalInterest - baseResults.totalInterest)} kr
            </div>
          )}
        </div>
        <div className="mt-2">
          {interestChanges.length === 0 && (
            <div className="text-gray-500 text-sm">No interest rate changes added.</div>
          )}
          {interestChanges.length > 0 && (
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="border p-2 text-gray-900 dark:text-gray-100">Year</th>
                  <th className="border p-2 text-gray-900 dark:text-gray-100">Month</th>
                  <th className="border p-2 text-gray-900 dark:text-gray-100">New Rate (%)</th>
                  <th className="border p-2 text-gray-900 dark:text-gray-100">Actions</th>
                </tr>
              </thead>
              <tbody>
                {interestChanges.map((c) => (
                  <tr key={c.id}>
                    <td className="border p-2">{c.year}</td>
                    <td className="border p-2">{c.month}</td>
                    <td className="border p-2">{c.newRate}</td>
                    <td className="border p-2">
                      <button
                        className="text-blue-600 hover:underline mr-2"
                        onClick={() => handleEditChange(c)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-600 hover:underline"
                        onClick={() => handleDeleteChange(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Main Inputs and Summary */}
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
                        <td className="border p-2 pl-8">Måned {((row.month - 1) % 12) + 1} <span className="text-xs text-gray-500">({row.interestRate.toFixed(2)}%)</span></td>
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
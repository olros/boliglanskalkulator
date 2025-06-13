import type { MortgageInputs as MortgageInputsType } from "../types/mortgage";

interface Props {
  inputs: MortgageInputsType;
  onInputChange: (name: string, value: number) => void;
  onCalculate?: () => void;
}

export default function MortgageInputs({ inputs, onInputChange, onCalculate }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onInputChange(name, parseFloat(value) || 0);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Mortgage Size</label>
        <input
          type="number"
          name="loanAmount"
          value={inputs.loanAmount || ""}
          onChange={handleChange}
          className="w-full p-3 mb-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
          min="0"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Down Payment (Years)</label>
          <input
            type="number"
            name="yearsRemaining"
            value={inputs.yearsRemaining || ""}
            onChange={handleChange}
            className="w-full p-3 mb-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Down Payment (Months)</label>
          <input
            type="number"
            name="monthsRemaining"
            value={inputs.monthsRemaining || ""}
            onChange={handleChange}
            className="w-full p-3 mb-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
            min="0"
            max="11"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Interest Rate (%)</label>
        <input
          type="number"
          name="interestRate"
          value={inputs.interestRate || ""}
          onChange={handleChange}
          className="w-full p-3 mb-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
          min="0"
          step="0.01"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Monthly Fees</label>
        <input
          type="number"
          name="monthlyFee"
          value={inputs.monthlyFee || ""}
          onChange={handleChange}
          className="w-full p-3 mb-3 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-600"
          min="0"
        />
      </div>
      {onCalculate && (
        <button
          className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg px-6 py-3 mt-2 text-lg shadow"
          onClick={onCalculate}
          type="button"
        >
          Calculate
        </button>
      )}
    </div>
  );
} 
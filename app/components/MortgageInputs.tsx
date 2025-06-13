import type { MortgageInputs as MortgageInputsType } from "../types/mortgage";

interface Props {
  inputs: MortgageInputsType;
  onInputChange: (name: string, value: number) => void;
}

export default function MortgageInputs({ inputs, onInputChange }: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onInputChange(name, parseFloat(value) || 0);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Loan Amount (kr)</label>
        <input
          type="number"
          name="loanAmount"
          value={inputs.loanAmount || ""}
          onChange={handleChange}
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
          onChange={handleChange}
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
            onChange={handleChange}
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
            onChange={handleChange}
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
          onChange={handleChange}
          className="w-full p-2 border rounded"
          min="0"
        />
      </div>
    </div>
  );
} 
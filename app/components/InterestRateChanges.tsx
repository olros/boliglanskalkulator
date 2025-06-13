import { useState } from "react";
import type { InterestChange } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";
import StyledTable from "./StyledTable";

interface Props {
  interestChanges: InterestChange[];
  onChangeAdded: (change: InterestChange) => void;
  onChangeUpdated: (change: InterestChange) => void;
  onChangeDeleted: (id: number) => void;
  keepPaymentOnRateDecrease: boolean;
  onKeepPaymentChange: (keep: boolean) => void;
  interestDifference?: number;
}

export default function InterestRateChanges({
  interestChanges,
  onChangeAdded,
  onChangeUpdated,
  onChangeDeleted,
  keepPaymentOnRateDecrease,
  onKeepPaymentChange,
  interestDifference
}: Props) {
  const [editChange, setEditChange] = useState<InterestChange | null>(null);

  const handleAddChange = () => {
    if (
      editChange &&
      editChange.year >= 0 &&
      editChange.month >= 0 &&
      editChange.month < 12 &&
      editChange.newRate > 0
    ) {
      if (editChange.id) {
        onChangeUpdated(editChange);
      } else {
        onChangeAdded(editChange);
      }
      setEditChange(null);
    }
  };

  return (
    <>
      <h2 className="text-white font-semibold text-lg mb-4">Interest Rate Changes</h2>
      <div className="mb-4">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-200">
          <input
            type="checkbox"
            checked={keepPaymentOnRateDecrease}
            onChange={e => onKeepPaymentChange(e.target.checked)}
            className="form-checkbox h-4 w-4 text-cyan-600"
          />
          <span className="text-gray-300">When interest rate decreases, keep monthly payment the same and shorten the loan period</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-4 items-end mb-4">
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Year</label>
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
            className="w-24 p-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Month</label>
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
            className="w-24 p-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">New Rate (%)</label>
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
            className="w-32 p-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg"
          />
        </div>
        <button
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg px-5 py-2 text-sm shadow"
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
            className="ml-2 px-5 py-2 rounded-lg border border-gray-500 text-gray-300 hover:bg-gray-700 text-sm"
            onClick={() => setEditChange(null)}
          >
            Cancel
          </button>
        )}
        {typeof interestDifference !== 'undefined' && (
          <div className="ml-8 text-sm font-medium text-cyan-300">
            Interest difference: {formatCurrency(interestDifference)}
          </div>
        )}
      </div>
      <div className="mt-2">
        {interestChanges.length === 0 && (
          <div className="text-gray-500 text-sm">No interest rate changes added.</div>
        )}
        {interestChanges.length > 0 && (
          <div className="overflow-x-auto">
            <StyledTable className="text-xs">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="border-b border-gray-700 p-2 font-semibold">Year</th>
                  <th className="border-b border-gray-700 p-2 font-semibold">Month</th>
                  <th className="border-b border-gray-700 p-2 font-semibold">New Rate (%)</th>
                  <th className="border-b border-gray-700 p-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {interestChanges.map((c, idx) => (
                  <tr key={c.id} className={`hover:bg-gray-700 ${idx === interestChanges.length - 1 ? '' : 'border-b border-cyan-700'}`}>
                    <td className="p-2 text-gray-100">{c.year}</td>
                    <td className="p-2 text-gray-100">{c.month}</td>
                    <td className="p-2 text-gray-100">{c.newRate}</td>
                    <td className="p-2">
                      <button
                        className="text-cyan-400 hover:underline mr-2 rounded-lg px-2 py-1 text-xs"
                        onClick={() => setEditChange({ ...c })}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-400 hover:underline rounded-lg px-2 py-1 text-xs"
                        onClick={() => onChangeDeleted(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </StyledTable>
          </div>
        )}
      </div>
    </>
  );
} 
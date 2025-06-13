import { useState } from "react";
import type { InterestChange } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";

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
    <div className="mb-8 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
      <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Interest Rate Changes</h2>
      <div className="mb-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-100">
          <input
            type="checkbox"
            checked={keepPaymentOnRateDecrease}
            onChange={e => onKeepPaymentChange(e.target.checked)}
            className="form-checkbox h-4 w-4 text-blue-600"
          />
          When interest rate decreases, keep monthly payment the same and shorten the loan period
        </label>
      </div>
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
        {typeof interestDifference !== 'undefined' && (
          <div className="ml-8 text-sm font-medium text-gray-900 dark:text-gray-100">
            Interest difference: {formatCurrency(interestDifference)}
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
                      onClick={() => setEditChange({ ...c })}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => onChangeDeleted(c.id)}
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
  );
} 
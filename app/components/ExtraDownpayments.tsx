import { useState } from "react";
import type { ExtraDownpayment } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";

interface Props {
  extraDownpayments: ExtraDownpayment[];
  onDownpaymentAdded: (downpayment: ExtraDownpayment) => void;
  onDownpaymentUpdated: (downpayment: ExtraDownpayment) => void;
  onDownpaymentDeleted: (id: number) => void;
}

export default function ExtraDownpayments({
  extraDownpayments,
  onDownpaymentAdded,
  onDownpaymentUpdated,
  onDownpaymentDeleted,
}: Props) {
  const [editDownpayment, setEditDownpayment] = useState<ExtraDownpayment | null>(null);

  const handleAddDownpayment = () => {
    if (
      editDownpayment &&
      editDownpayment.year >= 0 &&
      editDownpayment.month >= 0 &&
      editDownpayment.month < 12 &&
      editDownpayment.amount > 0
    ) {
      if (editDownpayment.id) {
        onDownpaymentUpdated(editDownpayment);
      } else {
        onDownpaymentAdded(editDownpayment);
      }
      setEditDownpayment(null);
    }
  };

  return (
    <div className="mb-8 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
      <h2 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Extra Downpayments</h2>
      <div className="flex flex-wrap gap-4 items-end mb-2">
        <div>
          <label className="block text-xs font-medium mb-1">Year</label>
          <input
            type="number"
            min={0}
            value={editDownpayment ? editDownpayment.year : ""}
            onChange={(e) =>
              setEditDownpayment((prev) => ({
                ...(prev || { id: 0, year: 0, month: 0, amount: 0 }),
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
            value={editDownpayment ? editDownpayment.month : ""}
            onChange={(e) =>
              setEditDownpayment((prev) => ({
                ...(prev || { id: 0, year: 0, month: 0, amount: 0 }),
                month: parseInt(e.target.value) || 0,
              }))
            }
            className="w-20 p-2 border rounded"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Amount (kr)</label>
          <input
            type="number"
            min={0}
            step={1000}
            value={editDownpayment ? editDownpayment.amount : ""}
            onChange={(e) =>
              setEditDownpayment((prev) => ({
                ...(prev || { id: 0, year: 0, month: 0, amount: 0 }),
                amount: parseFloat(e.target.value) || 0,
              }))
            }
            className="w-28 p-2 border rounded"
          />
        </div>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={handleAddDownpayment}
          disabled={
            !editDownpayment ||
            editDownpayment.year < 0 ||
            editDownpayment.month < 0 ||
            editDownpayment.month > 11 ||
            editDownpayment.amount <= 0
          }
        >
          {editDownpayment && editDownpayment.id ? "Update" : "Add"}
        </button>
        {editDownpayment && (
          <button
            className="ml-2 px-4 py-2 rounded border border-gray-400 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
            onClick={() => setEditDownpayment(null)}
          >
            Cancel
          </button>
        )}
      </div>
      <div className="mt-2">
        {extraDownpayments.length === 0 && (
          <div className="text-gray-500 text-sm">No extra downpayments added.</div>
        )}
        {extraDownpayments.length > 0 && (
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="border p-2 text-gray-900 dark:text-gray-100">Year</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Month</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Amount (kr)</th>
                <th className="border p-2 text-gray-900 dark:text-gray-100">Actions</th>
              </tr>
            </thead>
            <tbody>
              {extraDownpayments.map((d) => (
                <tr key={d.id}>
                  <td className="border p-2">{d.year}</td>
                  <td className="border p-2">{d.month}</td>
                  <td className="border p-2">{formatCurrency(d.amount)}</td>
                  <td className="border p-2">
                    <button
                      className="text-blue-600 hover:underline mr-2"
                      onClick={() => setEditDownpayment({ ...d })}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-600 hover:underline"
                      onClick={() => onDownpaymentDeleted(d.id)}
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
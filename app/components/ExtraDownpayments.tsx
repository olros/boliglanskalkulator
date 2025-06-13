import { useState } from "react";
import type { ExtraDownpayment } from "../types/mortgage";
import { formatCurrency } from "../utils/formatters";
import StyledTable from "./StyledTable";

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
    <>
      <h2 className="text-white font-semibold text-lg mb-4">Extra Downpayments</h2>
      <div className="flex flex-wrap gap-4 items-end mb-4">
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Year</label>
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
            className="w-24 p-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Month</label>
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
            className="w-24 p-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-300 mb-1">Amount (kr)</label>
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
            className="w-32 p-2 bg-gray-800 border border-gray-700 text-white placeholder-gray-400 rounded-lg"
          />
        </div>
        <button
          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg px-5 py-2 text-sm shadow"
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
            className="ml-2 px-5 py-2 rounded-lg border border-gray-500 text-gray-300 hover:bg-gray-700 text-sm"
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
          <div className="overflow-x-auto">
            <StyledTable className="text-xs">
              <thead>
                <tr className="bg-gray-900 text-white">
                  <th className="border-b border-gray-700 p-2 font-semibold">Year</th>
                  <th className="border-b border-gray-700 p-2 font-semibold">Month</th>
                  <th className="border-b border-gray-700 p-2 font-semibold">Amount (kr)</th>
                  <th className="border-b border-gray-700 p-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {extraDownpayments.map((d, idx) => (
                  <tr key={d.id} className={`hover:bg-gray-700 ${idx === extraDownpayments.length - 1 ? '' : 'border-b border-cyan-700'}`}>
                    <td className="p-2 text-gray-100">{d.year}</td>
                    <td className="p-2 text-gray-100">{d.month}</td>
                    <td className="p-2 text-gray-100">{formatCurrency(d.amount)}</td>
                    <td className="p-2">
                      <button
                        className="text-cyan-400 hover:underline mr-2 rounded-lg px-2 py-1 text-xs"
                        onClick={() => setEditDownpayment({ ...d })}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-400 hover:underline rounded-lg px-2 py-1 text-xs"
                        onClick={() => onDownpaymentDeleted(d.id)}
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
import { useEffect } from "react";
import { X, Loader2 } from "lucide-react";

const fmt = (value) => {
  const num = parseFloat(value);
  if (isNaN(num)) return value || "--";
  return `\u20B9${num.toLocaleString("en-IN")}`;
};

const statusColor = (status) => {
  if (!status) return "bg-slate-100 text-slate-600";
  const s = status.toLowerCase();
  if (s.includes("paid") || s.includes("settled") || s.includes("closed"))
    return "bg-emerald-100 text-emerald-700";
  if (s.includes("active") || s.includes("ongoing"))
    return "bg-amber-100 text-amber-700";
  if (s.includes("paused")) return "bg-red-100 text-red-700";
  return "bg-slate-100 text-slate-600";
};

export default function PaymentHistoryModal({
  isOpen,
  onClose,
  title,
  columns,
  data,
  loading,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 p-4 anim-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative w-full max-w-2xl max-h-[min(80vh,720px)] anim-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment history"
          className="absolute left-[calc(100%+16px)] top-0 hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-[999px] bg-white text-slate-600 shadow-sm hover:bg-slate-50 cursor-pointer"
        >
          <X size={16} />
        </button>

        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-h-[min(80vh,720px)] flex flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="sm:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X size={18} className="text-slate-400" />
            </button>
          </div>

          <div className="flex-1 overflow-auto p-5">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-teal-700 animate-spin" />
              </div>
            ) : !data || data.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">
                No records found.
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200">
                    {columns.map((col) => (
                      <th key={col.key} className="text-left py-3 px-3">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((row, idx) => (
                    <tr key={idx}>
                      {columns.map((col) => (
                        <td key={col.key} className="py-3 px-3 text-slate-700">
                          {col.isAmount ? (
                            <span className="font-bold">{fmt(row[col.key])}</span>
                          ) : col.isStatus ? (
                            <span
                              className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusColor(row[col.key])}`}
                            >
                              {row[col.key] || "--"}
                            </span>
                          ) : (
                            row[col.key] || "--"
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

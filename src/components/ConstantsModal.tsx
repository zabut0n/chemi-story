import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ATOMIC_WEIGHTS, PHYSICAL_CONSTANTS } from '../data/chapters';

interface ConstantsModalProps {
  open: boolean;
  onClose: () => void;
}

export const ConstantsModal: React.FC<ConstantsModalProps> = ({ open, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      aria-labelledby="constants-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <h2 id="constants-modal-title" className="text-lg font-bold text-slate-900">
          原子量・物理定数一覧
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="原子量・定数モーダルを閉じる"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="max-h-[75vh] overflow-y-auto px-6 py-5 space-y-6">
        <section>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">主な原子量</h3>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {ATOMIC_WEIGHTS.map((item) => (
              <div
                key={item.symbol}
                className="flex items-baseline justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <span className="font-semibold text-slate-900">{item.symbol}</span>
                <span className="font-mono text-sm text-slate-700 tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">物理定数</h3>
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
            {PHYSICAL_CONSTANTS.map((c) => (
              <div key={c.name} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">{c.name}</span>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {c.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </dialog>
  );
};

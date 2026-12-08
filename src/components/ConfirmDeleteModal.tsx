import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';

interface ConfirmDeleteModalProps {
  open: boolean;
  title?: string;
  message?: string;
  itemLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  t: TranslationDict;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  open,
  title,
  message,
  itemLabel,
  onConfirm,
  onCancel,
  t,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 id="confirm-delete-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {title || t.confirmDeleteTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {message || t.confirmDeleteMessage}
        </p>

        {itemLabel && (
          <div className="mt-3 px-3 py-2 bg-blue-50 dark:bg-slate-800 border border-blue-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100">
            {itemLabel}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 min-h-[44px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2.5 min-h-[44px] bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium cursor-pointer"
          >
            {t.confirmDeleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

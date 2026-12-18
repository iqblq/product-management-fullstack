import React, { useEffect } from 'react';
import { TrashIcon, Spinner, XIcon } from './Icons';
import { formatRupiah } from '../api';

const DeleteModal = ({ isOpen, onClose, onConfirm, product, isDeleting }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={!isDeleting ? onClose : undefined}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md transform rounded-2xl bg-white p-6 shadow-2xl transition-all border border-slate-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isDeleting}
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition disabled:opacity-50"
        >
          <XIcon className="h-5 w-5" />
        </button>

        {/* Icon & Title */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
            <TrashIcon className="h-6 w-6" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">Hapus Produk</h3>
            <p className="mt-1 text-sm text-slate-500">
              Apakah Anda yakin ingin menghapus produk ini dari database inventaris?
            </p>
          </div>
        </div>

        {/* Product Details Box */}
        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-800">{product.nama}</span>
            <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200">
              Stok: {product.stok}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-500">
            Harga: {formatRupiah(product.harga)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/30 disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <Spinner className="h-4 w-4" />
                <span>Menghapus...</span>
              </>
            ) : (
              <span>Ya, Hapus Produk</span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default DeleteModal;

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from './Navbar';
import { ArrowLeftIcon, Spinner, PackageIcon } from './Icons';
import { API_BASE_URL, formatRupiah } from '../api';

const TambahProduk = () => {
  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();

  const simpanProduk = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!nama.trim()) {
      setErrorMessage('Nama produk wajib diisi.');
      return;
    }
    if (Number(harga) < 0 || harga === '') {
      setErrorMessage('Harga produk tidak boleh kosong atau negatif.');
      return;
    }
    if (Number(stok) < 0 || stok === '') {
      setErrorMessage('Stok produk tidak boleh kosong atau negatif.');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(API_BASE_URL, {
        nama: nama.trim(),
        harga: Number(harga),
        stok: Number(stok),
      });

      // Navigate back with success state message
      navigate('/', {
        state: { message: `Produk "${nama}" berhasil ditambahkan ke inventaris.` },
      });
    } catch (error) {
      console.error('Gagal menambahkan produk:', error);
      setErrorMessage(
        error.response?.data?.message ||
        'Gagal menyimpan produk ke server backend. Pastikan server API berjalan.'
      );
      setIsSubmitting(false);
    }
  };

  const numericHarga = Number(harga) || 0;
  const numericStok = Number(stok) || 0;
  const totalValue = numericHarga * numericStok;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb & Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="group mb-3 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeftIcon className="h-4 w-4 transition group-hover:-translate-x-0.5" />
            <span>Kembali ke Katalog Produk</span>
          </Link>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Tambah Produk Baru
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Daftarkan produk baru ke database inventaris dengan mengisi informasi di bawah ini.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <span className="font-semibold">Terjadi Kesalahan: </span>
            {errorMessage}
          </div>
        )}

        {/* Main Grid: Form (Left) & Real-time Live Preview (Right) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          
          {/* Form Card (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
              <form onSubmit={simpanProduk} className="space-y-6">
                
                {/* Field 1: Nama Produk */}
                <div>
                  <label
                    htmlFor="nama"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Nama Produk <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="nama"
                    name="nama"
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Kemeja Flanel Slim Fit"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition"
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    Gunakan nama produk yang jelas dan mudah diidentifikasi.
                  </p>
                </div>

                {/* Field 2: Harga Satuan */}
                <div>
                  <label
                    htmlFor="harga"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    Harga Satuan (IDR) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative rounded-xl border border-slate-200 bg-slate-50/50 focus-within:border-slate-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/10 transition">
                    <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 font-mono text-xs font-bold text-slate-500">
                      Rp
                    </span>
                    <input
                      id="harga"
                      name="harga"
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={harga}
                      onChange={(e) => setHarga(e.target.value)}
                      placeholder="0"
                      className="w-full bg-transparent py-2.5 pl-11 pr-4 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  {numericHarga > 0 && (
                    <p className="mt-1.5 font-mono text-xs text-slate-600">
                      Terformat: <span className="font-semibold text-slate-900">{formatRupiah(numericHarga)}</span>
                    </p>
                  )}
                </div>

                {/* Field 3: Stok Awal */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="stok"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                    >
                      Jumlah Stok Fisik <span className="text-rose-500">*</span>
                    </label>
                    
                    {/* Quick quantity helpers */}
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] text-slate-400 mr-1">Cepat:</span>
                      {[10, 25, 50].map((qty) => (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => setStok(qty)}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition"
                        >
                          +{qty}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative rounded-xl border border-slate-200 bg-slate-50/50 focus-within:border-slate-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-slate-900/10 transition">
                    <input
                      id="stok"
                      name="stok"
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={stok}
                      onChange={(e) => setStok(e.target.value)}
                      placeholder="0"
                      className="w-full bg-transparent py-2.5 pl-4 pr-14 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-xs font-medium text-slate-400">
                      Unit
                    </span>
                  </div>
                </div>

                {/* Submit & Cancel Buttons */}
                <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <Link
                    to="/"
                    className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900"
                  >
                    Batal
                  </Link>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 active:scale-[0.98] disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner className="h-4 w-4" />
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <span>Simpan Produk</span>
                    )}
                  </button>
                </div>

              </form>
            </div>
          </div>

          {/* Live Preview Card (5 Cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Pratinjau Langsung
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                  Live Preview
                </span>
              </div>

              {/* Simulated Product Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 font-bold text-slate-700 text-lg border border-slate-200/60">
                    {nama.trim() ? nama.trim().charAt(0).toUpperCase() : <PackageIcon className="h-6 w-6 text-slate-400" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="font-mono text-xs text-slate-400">#PRD-PREVIEW</span>
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {nama.trim() || 'Nama Produk Anda'}
                    </h3>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-800">
                      {numericHarga > 0 ? formatRupiah(numericHarga) : 'Rp 0'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Status Stok</span>
                    {numericStok > 5 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Tersedia ({numericStok} unit)
                      </span>
                    ) : numericStok > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Menipis ({numericStok} unit)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                        Stok Habis
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Estimasi Nilai</span>
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {formatRupiah(totalValue)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Informational tip box */}
              <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-4 text-xs text-slate-500">
                <p className="font-semibold text-slate-700 mb-1">Sinkronisasi Database</p>
                Informasi produk yang disimpan akan langsung tercatat dan diperbarui secara otomatis pada database inventaris.
              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default TambahProduk;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Navbar from './Navbar';
import { ArrowLeftIcon, Spinner, PackageIcon } from './Icons';
import { API_BASE_URL, formatRupiah } from '../api';

const EditProduk = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch initial product data
  useEffect(() => {
    let isMounted = true;

    const getProdukById = async () => {
      setIsLoading(true);
      setErrorMessage('');
      try {
        const response = await axios.get(`${API_BASE_URL}/${id}`);
        if (isMounted) {
          setNama(response.data.nama || '');
          setHarga(response.data.harga ?? '');
          setStok(response.data.stok ?? '');
        }
      } catch (err) {
        console.error('Gagal mengambil data produk:', err);
        if (isMounted) {
          setErrorMessage(
            err.response?.status === 404
              ? 'Produk dengan ID ini tidak ditemukan di database.'
              : 'Gagal menghubungi server untuk mengambil data produk.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    getProdukById();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const updateProduk = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!nama.trim()) {
      setErrorMessage('Nama produk tidak boleh kosong.');
      return;
    }
    if (Number(harga) < 0 || harga === '') {
      setErrorMessage('Harga produk tidak valid.');
      return;
    }
    if (Number(stok) < 0 || stok === '') {
      setErrorMessage('Stok produk tidak valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.put(`${API_BASE_URL}/${id}`, {
        nama: nama.trim(),
        harga: Number(harga),
        stok: Number(stok),
      });

      // Redirect back with success message
      navigate('/', {
        state: { message: `Perubahan produk "${nama}" berhasil disimpan.` },
      });
    } catch (err) {
      console.error('Gagal memperbarui produk:', err);
      setErrorMessage(
        err.response?.data?.message || 'Gagal menyimpan perubahan. Pastikan backend aktif.'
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

          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Perbarui Informasi Produk
            </h1>
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
              #PRD-{String(id).padStart(3, '0')}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Perbarui nama, nominal harga, atau stok unit produk yang tersimpan.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <span className="font-semibold">Perhatian: </span>
            {errorMessage}
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
              <div className="h-4 bg-slate-200 rounded w-1/4"></div>
              <div className="h-10 bg-slate-200 rounded"></div>
              <div className="h-4 bg-slate-200 rounded w-1/4"></div>
              <div className="h-10 bg-slate-200 rounded"></div>
              <div className="h-4 bg-slate-200 rounded w-1/4"></div>
              <div className="h-10 bg-slate-200 rounded"></div>
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-8 h-64"></div>
          </div>
        ) : (
          /* Main Form & Real-time Live Preview */
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            
            {/* Form Column (7 Cols) */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
                <form onSubmit={updateProduk} className="space-y-6">
                  
                  {/* Field 1: Nama */}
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
                      placeholder="Masukkan nama produk"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition"
                    />
                  </div>

                  {/* Field 2: Harga */}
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

                  {/* Field 3: Stok */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="stok"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                      >
                        Jumlah Stok Fisik <span className="text-rose-500">*</span>
                      </label>

                      {/* Quick quantity adjustment */}
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-slate-400 mr-1">Sesuaikan:</span>
                        {[1, 5, 10].map((step) => (
                          <button
                            key={step}
                            type="button"
                            onClick={() => setStok(Number(stok) + step)}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition"
                          >
                            +{step}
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
                          <span>Menyimpan Perubahan...</span>
                        </>
                      ) : (
                        <span>Simpan Perubahan</span>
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
                    Pratinjau Hasil Perubahan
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
                      <span className="font-mono text-xs text-slate-400">#PRD-{String(id).padStart(3, '0')}</span>
                      <h3 className="text-base font-bold text-slate-900 truncate">
                        {nama.trim() || 'Nama Produk'}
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

                {/* Info Card */}
                <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-4 text-xs text-slate-500">
                  <p className="font-semibold text-slate-700 mb-1">Catatan Pembaruan</p>
                  Data produk akan langsung diperbarui di seluruh sistem inventaris dan status ketersediaan akan terkalkulasi ulang secara otomatis.
                </div>
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
};

export default EditProduk;
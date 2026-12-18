import React, { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import useSWR, { useSWRConfig } from 'swr';
import Navbar from './Navbar';
import DeleteModal from './DeleteModal';
import Toast from './Toast';
import {
  PackageIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  SearchIcon,
  DollarIcon,
  LayersIcon,
  AlertTriangleIcon,
  RefreshCwIcon,
  XIcon,
} from './Icons';
import { API_BASE_URL, formatRupiah, formatNumber } from '../api';

const fetcher = async (url) => {
  const response = await axios.get(url, {
    headers: { Accept: 'application/json' },
    timeout: 6000,
  });
  return response.data;
};

const DaftarProduk = () => {
  const { mutate } = useSWRConfig();
  const location = useLocation();

  const { data, error, isLoading, isValidating } = useSWR(API_BASE_URL, fetcher, {
    revalidateOnFocus: true,
  });

  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, available, low, empty
  const [sortBy, setSortBy] = useState('default'); // default, name-asc, price-asc, price-desc, stock-desc
  const [selectedProductForDelete, setSelectedProductForDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState(location.state?.message || '');
  const [toastType, setToastType] = useState('success');

  // Stats calculation
  const stats = useMemo(() => {
    if (!data || !Array.isArray(data)) {
      return { totalProducts: 0, totalStock: 0, totalValue: 0, lowStockCount: 0, outOfStockCount: 0 };
    }

    let totalStock = 0;
    let totalValue = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    data.forEach((p) => {
      const stock = Number(p.stok) || 0;
      const price = Number(p.harga) || 0;
      totalStock += stock;
      totalValue += stock * price;

      if (stock === 0) {
        outOfStockCount++;
      } else if (stock <= 5) {
        lowStockCount++;
      }
    });

    return {
      totalProducts: data.length,
      totalStock,
      totalValue,
      lowStockCount,
      outOfStockCount,
    };
  }, [data]);

  // Filter and sort items
  const filteredProducts = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];

    let result = [...data];

    // Filter by search query
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.nama?.toLowerCase().includes(q) ||
          String(p.id).includes(q)
      );
    }

    // Filter by stock status
    if (filterStatus === 'available') {
      result = result.filter((p) => Number(p.stok) > 5);
    } else if (filterStatus === 'low') {
      result = result.filter((p) => Number(p.stok) > 0 && Number(p.stok) <= 5);
    } else if (filterStatus === 'empty') {
      result = result.filter((p) => Number(p.stok) === 0);
    }

    // Sort items
    if (sortBy === 'name-asc') {
      result.sort((a, b) => (a.nama || '').localeCompare(b.nama || ''));
    } else if (sortBy === 'price-asc') {
      result.sort((a, b) => Number(a.harga) - Number(b.harga));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => Number(b.harga) - Number(a.harga));
    } else if (sortBy === 'stock-desc') {
      result.sort((a, b) => Number(b.stok) - Number(a.stok));
    } else {
      // Default: sort by id descending (newest first)
      result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [data, searchTerm, filterStatus, sortBy]);

  // Handle delete action
  const confirmDelete = async () => {
    if (!selectedProductForDelete) return;

    setIsDeleting(true);
    try {
      await axios.delete(`${API_BASE_URL}/${selectedProductForDelete.id}`);
      await mutate(API_BASE_URL);
      setToastType('success');
      setToastMessage(`Produk "${selectedProductForDelete.nama}" berhasil dihapus.`);
      setSelectedProductForDelete(null);
    } catch (err) {
      console.error('Gagal menghapus produk:', err);
      setToastType('error');
      setToastMessage('Gagal menghapus produk. Pastikan server backend aktif.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleManualRefresh = async () => {
    await mutate(API_BASE_URL);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Page Title & Subtitle */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Katalog Inventaris
              </h1>
              {isValidating && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-pulse" />
                  Sinkronisasi...
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Kelola stok, harga, dan ketersediaan produk secara real-time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleManualRefresh}
              title="Perbarui Data"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 active:rotate-45"
            >
              <RefreshCwIcon className={`h-4 w-4 ${isValidating ? 'animate-spin' : ''}`} />
            </button>

            <Link
              to="/tambah"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 active:scale-[0.98]"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Tambah Produk Baru</span>
            </Link>
          </div>
        </div>

        {/* Error Notification Banner if API fails */}
        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-rose-100 p-2 text-rose-600">
                <AlertTriangleIcon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-rose-900">
                  Koneksi Backend Terkendala
                </h3>
                <p className="mt-1 text-sm text-rose-700">
                  Gagal menghubungi API di <code className="font-mono bg-rose-100/80 px-1 py-0.5 rounded text-xs">{API_BASE_URL}</code>. Pastikan server backend Node.js Anda berjalan di terminal (<code className="font-mono bg-rose-100/80 px-1 py-0.5 rounded text-xs">node server.js</code>).
                </p>
                <div className="mt-3">
                  <button
                    onClick={handleManualRefresh}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                  >
                    Coba Hubungkan Ulang
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stat Cards / Metrics Overview */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          
          {/* Card 1: Total SKU */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Jenis Produk
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <PackageIcon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {isLoading ? '...' : stats.totalProducts}
              </span>
              <span className="text-xs text-slate-500">SKU terdaftar</span>
            </div>
          </div>

          {/* Card 2: Total Fisik Stok */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Stok Fisik
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <LayersIcon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {isLoading ? '...' : formatNumber(stats.totalStock)}
              </span>
              <span className="text-xs text-slate-500">unit barang</span>
            </div>
          </div>

          {/* Card 3: Total Nilai Inventaris */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Estimasi Nilai Aset
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <DollarIcon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl font-bold font-mono tracking-tight text-slate-900 sm:text-2xl">
                {isLoading ? '...' : formatRupiah(stats.totalValue)}
              </span>
              <p className="mt-1 text-xs text-slate-500">Berdasarkan stok saat ini</p>
            </div>
          </div>

          {/* Card 4: Perhatian Stok */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Perlu Restock
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <AlertTriangleIcon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {isLoading ? '...' : stats.lowStockCount + stats.outOfStockCount}
              </span>
              <span className="text-xs text-slate-500">
                ({stats.outOfStockCount} habis, {stats.lowStockCount} menipis)
              </span>
            </div>
          </div>

        </section>

        {/* Filter, Search, and Controls Bar */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <SearchIcon className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari berdasarkan nama atau ID produk..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
              >
                <XIcon className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filter Status Pills & Sort */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="available">Stok Tersedia (&gt;5)</option>
              <option value="low">Stok Menipis (1-5)</option>
              <option value="empty">Stok Habis (0)</option>
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 cursor-pointer"
            >
              <option value="default">Urutan: Terbaru</option>
              <option value="name-asc">Nama (A - Z)</option>
              <option value="price-asc">Harga (Termurah)</option>
              <option value="price-desc">Harga (Termahal)</option>
              <option value="stock-desc">Stok Terbanyak</option>
            </select>

          </div>
        </div>

        {/* Main Data Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              
              {/* Table Header */}
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th scope="col" className="w-16 px-5 py-3.5 text-center">No</th>
                  <th scope="col" className="px-5 py-3.5">Informasi Produk</th>
                  <th scope="col" className="px-5 py-3.5">Harga Satuan</th>
                  <th scope="col" className="px-5 py-3.5">Stok Fisik</th>
                  <th scope="col" className="px-5 py-3.5 hidden md:table-cell">Estimasi Nilai</th>
                  <th scope="col" className="px-5 py-3.5 text-center">Aksi</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-slate-100">
                
                {/* Loading Skeleton */}
                {isLoading && (
                  <>
                    {[1, 2, 3, 4].map((i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-5 py-4 text-center">
                          <div className="h-4 w-6 mx-auto bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="h-4 w-40 bg-slate-200 rounded mb-1.5"></div>
                          <div className="h-3 w-20 bg-slate-100 rounded"></div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="h-4 w-28 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="h-6 w-20 bg-slate-200 rounded-full"></div>
                        </td>
                        <td className="px-5 py-4 hidden md:table-cell">
                          <div className="h-4 w-24 bg-slate-200 rounded"></div>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <div className="h-8 w-24 bg-slate-200 rounded-lg mx-auto"></div>
                        </td>
                      </tr>
                    ))}
                  </>
                )}

                {/* Data Rows */}
                {!isLoading && filteredProducts.map((produk, idx) => {
                  const stock = Number(produk.stok) || 0;
                  const price = Number(produk.harga) || 0;
                  const rowValue = stock * price;
                  const initialLetter = produk.nama ? produk.nama.charAt(0).toUpperCase() : 'P';

                  return (
                    <tr
                      key={produk.id}
                      className="group transition-colors hover:bg-slate-50/70"
                    >
                      {/* No */}
                      <td className="px-5 py-4 text-center font-mono text-xs text-slate-400">
                        {idx + 1}
                      </td>

                      {/* Product Name & SKU */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-bold text-slate-700 text-sm border border-slate-200/60">
                            {initialLetter}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900 group-hover:text-slate-900 capitalize">
                              {produk.nama}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-[11px] text-slate-400">
                                #PRD-{String(produk.id).padStart(3, '0')}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-5 py-4 font-mono font-medium text-slate-800 tabular-nums">
                        {formatRupiah(price)}
                      </td>

                      {/* Stock Badge */}
                      <td className="px-5 py-4">
                        {stock > 5 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200/60">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {stock} unit
                          </span>
                        ) : stock > 0 ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200/60">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            Sisa {stock} unit
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200/60">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Habis
                          </span>
                        )}
                      </td>

                      {/* Total Row Value */}
                      <td className="px-5 py-4 font-mono text-xs text-slate-500 tabular-nums hidden md:table-cell">
                        {formatRupiah(rowValue)}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Edit Button */}
                          <Link
                            to={`/edit/${produk.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900"
                            title="Edit Produk"
                          >
                            <PencilIcon className="h-3.5 w-3.5 text-slate-500" />
                            <span>Edit</span>
                          </Link>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedProductForDelete(produk)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 hover:text-rose-700"
                            title="Hapus Produk"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}

                {/* Empty State */}
                {!isLoading && filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <PackageIcon className="h-7 w-7" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-slate-900">
                        {searchTerm ? 'Tidak ada produk yang cocok' : 'Belum ada data produk'}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                        {searchTerm
                          ? `Tidak ditemukan produk dengan kata kunci "${searchTerm}". Silakan periksa kembali filter atau pencarian Anda.`
                          : 'Katalog inventaris Anda saat ini masih kosong. Silakan tambahkan produk baru pertama Anda.'}
                      </p>
                      <div className="mt-5">
                        {searchTerm ? (
                          <button
                            onClick={() => {
                              setSearchTerm('');
                              setFilterStatus('all');
                            }}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition"
                          >
                            Reset Pencarian
                          </button>
                        ) : (
                          <Link
                            to="/tambah"
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition"
                          >
                            <PlusIcon className="h-4 w-4" />
                            Tambah Produk Sekarang
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* Table Footer with Summary Info */}
          {!isLoading && data && data.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200/80 bg-slate-50/50 px-5 py-3.5 text-xs text-slate-500">
              <div>
                Menampilkan <span className="font-semibold text-slate-700">{filteredProducts.length}</span> dari <span className="font-semibold text-slate-700">{data.length}</span> total produk
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                  Tersedia
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                  Menipis (&le; 5)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                  Habis
                </span>
              </div>
            </div>
          )}
        </div>

      </main>

      {/* Professional SaaS Footer */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">StockFlow</span>
            <span>&bull;</span>
            <span>Sistem Manajemen Inventaris & Logistik Terpadu</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 border border-emerald-200/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sistem Operasional
            </span>
          </div>
        </div>
      </footer>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={!!selectedProductForDelete}
        product={selectedProductForDelete}
        onClose={() => setSelectedProductForDelete(null)}
        onConfirm={confirmDelete}
        isDeleting={isDeleting}
      />

      {/* Toast Notification */}
      <Toast
        message={toastMessage}
        type={toastType}
        onClose={() => setToastMessage('')}
      />

    </div>
  );
};

export default DaftarProduk;

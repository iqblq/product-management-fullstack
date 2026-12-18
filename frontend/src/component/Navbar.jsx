import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PackageIcon, PlusIcon } from './Icons';

const Navbar = () => {
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isTambah = location.pathname === '/tambah';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition group-hover:bg-slate-800">
            <PackageIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
                StockFlow
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200/80 inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live v1.0
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Sistem Manajemen Inventaris & Produk
            </p>
          </div>
        </Link>

        {/* Navigation & Action */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="flex items-center gap-1 rounded-xl bg-slate-100/80 p-1 border border-slate-200/60">
            <Link
              to="/"
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition ${
                isHome
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Katalog
            </Link>
            <Link
              to="/tambah"
              className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition ${
                isTambah
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              + Baru
            </Link>
          </nav>

          {isHome && (
            <Link
              to="/tambah"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 active:scale-[0.98]"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Tambah Produk</span>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
};

export default Navbar;

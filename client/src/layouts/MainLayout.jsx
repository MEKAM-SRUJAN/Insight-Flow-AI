import React, { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiBarChart2,
  FiUploadCloud,
  FiMessageSquare,
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiDatabase,
  FiLogIn,
  FiLogOut,
  FiZap,
} from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: FiBarChart2, end: true },
  { to: '/upload', label: 'Datasets', icon: FiUploadCloud },
  { to: '/chat', label: 'AI Assistant', icon: FiMessageSquare },
];

const MainLayout = () => {
  const { darkMode, toggleTheme } = useTheme();
  const { user, backendOnline, logout } = useAuth();
  const { datasets, activeDataset, setActiveDatasetId } = useData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pageTitle =
    location.pathname === '/upload'
      ? 'Dataset Studio'
      : location.pathname === '/chat'
      ? 'AI Data Assistant'
      : 'Analytics Dashboard';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-50 transition-colors duration-300 relative overflow-x-clip">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-500/15 dark:bg-blue-600/15 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-indigo-600/15 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-indigo-500/10 dark:bg-emerald-600/10 blur-3xl" />
      </div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-68 shrink-0 flex flex-col border-r border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/70">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <FiZap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
                InsightFlow
              </span>
              <span className="ml-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
                AI
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`
              }
            >
              <Icon className="w-4.5 h-4.5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}

          {/* Active Dataset Quick Switch */}
          {datasets.length > 0 && (
            <div className="pt-6">
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Quick Switch ({datasets.length})
              </p>
              <div className="space-y-1">
                {datasets.slice(0, 5).map((ds) => {
                  const isActive = ds._id === activeDataset?._id;
                  return (
                    <button
                      key={ds._id}
                      onClick={() => {
                        setActiveDatasetId(ds._id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs transition-all ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200/70 dark:border-blue-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <FiDatabase className="w-3.5 h-3.5 shrink-0 opacity-80" />
                      <span className="truncate">{ds.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </nav>

        {/* Bottom Status & User */}
        <div className="p-4 border-t border-slate-200/70 dark:border-slate-800/70 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'
                }`}
              />
              {backendOnline ? 'API Connected' : 'Interactive Mode'}
            </span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase">
              {backendOnline ? 'Live' : 'Local AI'}
            </span>
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
              {(user?.name || 'D').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate text-slate-900 dark:text-white">
                {user?.name || 'Demo Analyst'}
              </p>
              <p className="text-[11px] truncate text-slate-500 dark:text-slate-400">
                {user?.email || 'demo@insightflow.ai'}
              </p>
            </div>
            {user?.isDemo ? (
              <Link
                to="/login"
                title="Sign in"
                className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <FiLogIn className="w-4 h-4" />
              </Link>
            ) : (
              <button
                onClick={logout}
                title="Sign out"
                className="p-2 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <FiLogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-18 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Open menu"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                {pageTitle}
              </h1>
              {activeDataset && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                  Active: <span className="font-medium text-blue-600 dark:text-blue-400">{activeDataset.name}</span>{' '}
                  • {activeDataset.rowCount.toLocaleString()} rows × {activeDataset.columnCount} cols
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/upload"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:opacity-95 transition-opacity"
            >
              <FiUploadCloud className="w-4 h-4" />
              Upload Data
            </Link>
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70 text-slate-600 dark:text-amber-300 hover:scale-105 transition-transform"
            >
              {darkMode ? <FiSun className="w-4.5 h-4.5" /> : <FiMoon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </header>

        {/* Page View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;

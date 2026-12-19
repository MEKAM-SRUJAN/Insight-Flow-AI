import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  FiDatabase,
  FiColumns,
  FiCheckCircle,
  FiTrendingUp,
  FiMessageSquare,
  FiUploadCloud,
  FiDownload,
  FiZap,
} from 'react-icons/fi';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { groupSumBy } from '../utils/localAnalytics';
import DataTable from '../components/DataTable';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

const PALETTE = ['#3b82f6', '#6366f1', '#10b981', '#06b6d4', '#f59e0b', '#ec4899'];

const Dashboard = () => {
  const { datasets, activeDataset, setActiveDatasetId } = useData();
  const { darkMode } = useTheme();
  const [selectedMetric, setSelectedMetric] = useState('');
  const [selectedDimension, setSelectedDimension] = useState('');

  const numericCols = useMemo(
    () => (activeDataset?.columns || []).filter((c) => c.type === 'numeric'),
    [activeDataset]
  );
  const categoricalCols = useMemo(
    () => (activeDataset?.columns || []).filter((c) => c.type === 'categorical'),
    [activeDataset]
  );

  const metricCol = useMemo(() => {
    if (selectedMetric && numericCols.some((c) => c.name === selectedMetric)) {
      return numericCols.find((c) => c.name === selectedMetric);
    }
    return numericCols[0] || null;
  }, [numericCols, selectedMetric]);

  const dimCol = useMemo(() => {
    if (selectedDimension && categoricalCols.some((c) => c.name === selectedDimension)) {
      return categoricalCols.find((c) => c.name === selectedDimension);
    }
    return categoricalCols[0] || null;
  }, [categoricalCols, selectedDimension]);

  const secondDimCol = useMemo(() => {
    if (categoricalCols.length > 1) {
      return categoricalCols.find((c) => c.name !== dimCol?.name) || categoricalCols[0];
    }
    return dimCol;
  }, [categoricalCols, dimCol]);

  const chartColors = useMemo(
    () => ({
      text: darkMode ? '#cbd5e1' : '#334155',
      grid: darkMode ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.12)',
    }),
    [darkMode]
  );

  const lineData = useMemo(() => {
    if (!activeDataset || !metricCol) return null;
    const rows = activeDataset.sampleRows || [];
    const labels = dimCol ? groupSumBy(rows, dimCol.name, metricCol.name).map((g) => g.label) : rows.slice(0, 20).map((_, i) => `#${i + 1}`);
    const values = dimCol
      ? groupSumBy(rows, dimCol.name, metricCol.name).map((g) => g.value)
      : rows.slice(0, 20).map((r) => Number(r[metricCol.name]) || 0);

    return {
      labels,
      datasets: [
        {
          label: metricCol.name,
          data: values,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.18)',
          borderWidth: 2.5,
          tension: 0.38,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#3b82f6',
        },
      ],
    };
  }, [activeDataset, metricCol, dimCol]);

  const barData = useMemo(() => {
    if (!activeDataset || !metricCol) return null;
    const rows = activeDataset.sampleRows || [];
    const groupCol = secondDimCol || dimCol;
    const grouped = groupCol
      ? groupSumBy(rows, groupCol.name, metricCol.name)
          .sort((a, b) => b.value - a.value)
          .slice(0, 8)
      : rows.slice(0, 8).map((r, i) => ({ label: `Row ${i + 1}`, value: Number(r[metricCol.name]) || 0 }));

    return {
      labels: grouped.map((g) => g.label),
      datasets: [
        {
          label: `${metricCol.name} by ${groupCol?.name || 'Record'}`,
          data: grouped.map((g) => g.value),
          backgroundColor: grouped.map((_, i) => PALETTE[i % PALETTE.length]),
          borderRadius: 8,
          maxBarThickness: 48,
        },
      ],
    };
  }, [activeDataset, metricCol, dimCol, secondDimCol]);

  const doughnutData = useMemo(() => {
    if (!dimCol?.topValues?.length) return null;
    return {
      labels: dimCol.topValues.map((t) => t.label),
      datasets: [
        {
          data: dimCol.topValues.map((t) => t.count),
          backgroundColor: PALETTE,
          borderColor: darkMode ? '#0f172a' : '#ffffff',
          borderWidth: 2,
          hoverOffset: 8,
        },
      ],
    };
  }, [dimCol, darkMode]);

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: chartColors.text, font: { size: 12, weight: 500 } },
      },
      tooltip: {
        backgroundColor: darkMode ? '#1e293b' : '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 10,
        cornerRadius: 10,
      },
    },
    scales: {
      x: { ticks: { color: chartColors.text, font: { size: 11 } }, grid: { display: false } },
      y: { ticks: { color: chartColors.text, font: { size: 11 } }, grid: { color: chartColors.grid } },
    },
  };

  const handleExportReport = () => {
    if (!activeDataset) return;
    const blob = new Blob([JSON.stringify(activeDataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDataset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeDataset) {
    return (
      <div className="glass-card text-center py-20 max-w-xl mx-auto">
        <FiUploadCloud className="w-12 h-12 text-blue-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold mb-2">No datasets loaded yet</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
          Upload a CSV, TSV, or JSON file—or load a sample dataset—to unlock interactive charts and AI insights.
        </p>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-lg shadow-blue-500/25"
        >
          <FiUploadCloud className="w-4 h-4" />
          Go to Dataset Studio
        </Link>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Records',
      value: activeDataset.rowCount.toLocaleString(),
      sub: `${activeDataset.fileType.toUpperCase()} dataset`,
      icon: FiDatabase,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      label: 'Columns Profiled',
      value: activeDataset.columnCount,
      sub: `${numericCols.length} numeric • ${categoricalCols.length} categorical`,
      icon: FiColumns,
      color: 'from-indigo-500 to-purple-600',
    },
    {
      label: 'Data Quality',
      value: `${activeDataset.summary?.qualityScore ?? 100}%`,
      sub: `${activeDataset.summary?.missingCells ?? 0} missing cells`,
      icon: FiCheckCircle,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      label: metricCol ? `Avg ${metricCol.name}` : 'Primary Metric',
      value: metricCol ? (metricCol.mean ?? 0).toLocaleString() : '—',
      sub: metricCol ? `Total: ${(metricCol.sum ?? 0).toLocaleString()}` : 'No numeric field',
      icon: FiTrendingUp,
      color: 'from-cyan-500 to-blue-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Dataset
            </label>
            <select
              value={activeDataset._id}
              onChange={(e) => {
                setActiveDatasetId(e.target.value);
                setSelectedMetric('');
                setSelectedDimension('');
              }}
              className="px-3 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              {datasets.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {numericCols.length > 0 && (
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Metric
              </label>
              <select
                value={metricCol?.name || ''}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                {numericCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {categoricalCols.length > 0 && (
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Group By
              </label>
              <select
                value={dimCol?.name || ''}
                onChange={(e) => setSelectedDimension(e.target.value)}
                className="px-3 py-2 rounded-xl text-sm font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                {categoricalCols.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FiDownload className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <Link
            to="/chat"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 hover:opacity-95 transition-opacity"
          >
            <FiMessageSquare className="w-3.5 h-3.5" />
            Ask AI About This Data
          </Link>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-card p-5 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {kpi.label}
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5 truncate">
                {kpi.value}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">{kpi.sub}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center shrink-0 shadow-lg`}>
              <kpi.icon className="w-5 h-5 text-white" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Insights Strip */}
      {activeDataset.insights?.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 border-l-4 border-l-blue-500"
        >
          <div className="flex items-center gap-2 mb-3">
            <FiZap className="w-4.5 h-4.5 text-blue-500" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Automated AI Insights
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeDataset.insights.map((insight, i) => (
              <div
                key={i}
                className="text-sm text-slate-700 dark:text-slate-200 bg-slate-100/70 dark:bg-slate-800/60 px-3.5 py-2.5 rounded-xl"
              >
                {insight}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            {metricCol ? `${metricCol.name} Trend` : 'Metric Trend'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Aggregated across {dimCol?.name || 'records'}
          </p>
          <div className="h-72">
            {lineData ? <Line data={lineData} options={commonOptions} /> : <EmptyChart />}
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Segment Comparison
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {metricCol?.name || 'Value'} grouped by {secondDimCol?.name || dimCol?.name || 'row'}
          </p>
          <div className="h-72">
            {barData ? <Bar data={barData} options={commonOptions} /> : <EmptyChart />}
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Distribution Share
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Record count across top {dimCol?.name || 'categories'}
          </p>
          <div className="h-72 flex items-center justify-center">
            {doughnutData ? (
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '62%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { color: chartColors.text, padding: 14, font: { size: 12 } },
                    },
                  },
                }}
              />
            ) : (
              <EmptyChart message="Upload a dataset with a categorical column to view distribution." />
            )}
          </div>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Top Correlations
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Pearson correlation between numeric fields
          </p>
          {activeDataset.analysis?.correlations?.length > 0 ? (
            <div className="space-y-3 mt-2">
              {activeDataset.analysis.correlations.slice(0, 6).map((c, idx) => {
                const abs = Math.min(100, Math.round(Math.abs(c.value) * 100));
                const positive = c.value >= 0;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-200 truncate">
                        {c.a} <span className="text-slate-400">×</span> {c.b}
                      </span>
                      <span
                        className={`font-bold ${
                          positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                        }`}
                      >
                        {positive ? '+' : ''}
                        {c.value}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          positive
                            ? 'bg-gradient-to-r from-blue-500 to-emerald-500'
                            : 'bg-gradient-to-r from-amber-500 to-rose-500'
                        }`}
                        style={{ width: `${abs}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyChart message="At least two numeric columns are needed to compute correlations." />
          )}
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        rows={activeDataset.sampleRows || []}
        title={`${activeDataset.name} — Interactive Records`}
      />
    </div>
  );
};

const EmptyChart = ({ message = 'No numeric data available for this chart.' }) => (
  <div className="h-full flex items-center justify-center text-sm text-slate-400 text-center px-6">
    {message}
  </div>
);

export default Dashboard;

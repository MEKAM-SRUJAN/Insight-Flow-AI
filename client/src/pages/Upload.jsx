import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiUploadCloud,
  FiFileText,
  FiTrash2,
  FiCheckCircle,
  FiBarChart2,
  FiRefreshCw,
  FiMessageSquare,
} from 'react-icons/fi';
import { useData } from '../context/DataContext';
import DataTable from '../components/DataTable';

const Upload = () => {
  const {
    datasets,
    activeDataset,
    setActiveDatasetId,
    uploadDataset,
    deleteDataset,
    resetSampleDatasets,
  } = useData();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);

  const processFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setStatus(null);
    try {
      const created = await uploadDataset(file);
      setStatus({
        type: 'success',
        message: `Analyzed "${created.name}" — ${created.rowCount.toLocaleString()} rows × ${created.columnCount} columns ready!`,
      });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Could not parse the uploaded file.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  return (
    <div className="space-y-6">
      {/* Dropzone */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`glass-card p-10 text-center cursor-pointer border-2 border-dashed transition-all ${
          dragging
            ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
            : 'border-slate-300 dark:border-slate-700 hover:border-blue-400'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.tsv,.json,.xlsx,.xls"
          className="hidden"
          onChange={(e) => {
            processFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/25">
          <FiUploadCloud className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {uploading ? 'Analyzing your dataset...' : 'Drop your dataset here or click to browse'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
          Supports CSV, TSV, JSON, and Excel (.xlsx / .xls) files — parsed automatically with smart delimiter and schema detection.
        </p>
      </motion.div>

      {status && (
        <div
          className={`px-4 py-3 rounded-xl text-sm flex items-center justify-between gap-3 ${
            status.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400'
          }`}
        >
          <span className="flex items-center gap-2">
            {status.type === 'success' && <FiCheckCircle className="w-4 h-4 shrink-0" />}
            {status.message}
          </span>
          {status.type === 'success' && (
            <button
              onClick={() => navigate('/')}
              className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold shrink-0 hover:bg-emerald-700"
            >
              View Dashboard
            </button>
          )}
        </div>
      )}

      {/* Dataset Library */}
      <div className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Your Dataset Library ({datasets.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a dataset to inspect its schema, visualize trends, or chat with AI.
            </p>
          </div>
          <button
            onClick={resetSampleDatasets}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <FiRefreshCw className="w-3.5 h-3.5" />
            Restore Samples
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {datasets.map((ds) => {
            const isActive = ds._id === activeDataset?._id;
            return (
              <div
                key={ds._id}
                onClick={() => setActiveDatasetId(ds._id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-500/10 shadow-md shadow-blue-500/10'
                    : 'border-slate-200 dark:border-slate-700/80 bg-white/60 dark:bg-slate-800/40 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <FiFileText className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {ds.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {ds.rowCount.toLocaleString()} rows • {ds.columnCount} cols • {ds.fileType.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteDataset(ds._id);
                    }}
                    title="Delete dataset"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Quality: {ds.summary?.qualityScore ?? 100}%
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDatasetId(ds._id);
                        navigate('/');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                    >
                      <FiBarChart2 className="w-3 h-3" />
                      Charts
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDatasetId(ds._id);
                        navigate('/chat');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-700 text-white font-semibold hover:opacity-90"
                    >
                      <FiMessageSquare className="w-3 h-3" />
                      AI
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Schema Profiler */}
      {activeDataset && (
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Schema & Column Profile — {activeDataset.name}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-slate-700/60">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-100/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-2.5 font-semibold">Column</th>
                  <th className="px-4 py-2.5 font-semibold">Type</th>
                  <th className="px-4 py-2.5 font-semibold">Unique</th>
                  <th className="px-4 py-2.5 font-semibold">Missing</th>
                  <th className="px-4 py-2.5 font-semibold">Key Stat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                {(activeDataset.columns || []).map((col) => (
                  <tr key={col.name}>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                      {col.name}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          col.type === 'numeric'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {col.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">{col.uniqueCount}</td>
                    <td className="px-4 py-2.5">{col.nullCount}</td>
                    <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 text-xs">
                      {col.type === 'numeric'
                        ? `Avg: ${col.mean?.toLocaleString()} | Range: ${col.min?.toLocaleString()}–${col.max?.toLocaleString()}`
                        : col.topValues?.[0]
                        ? `Top: "${col.topValues[0].label}" (${col.topValues[0].count})`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeDataset && (
        <DataTable rows={activeDataset.sampleRows || []} maxRows={25} title="Uploaded Data Preview" />
      )}
    </div>
  );
};

export default Upload;

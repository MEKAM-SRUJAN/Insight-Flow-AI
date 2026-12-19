import React, { useMemo, useState } from 'react';
import { FiSearch, FiArrowUp, FiArrowDown } from 'react-icons/fi';

const DataTable = ({ rows = [], maxRows = 50, title = 'Data Preview' }) => {
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const columns = useMemo(() => (rows.length > 0 ? Object.keys(rows[0]) : []), [rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = rows.filter((row) =>
        columns.some((col) => String(row[col] ?? '').toLowerCase().includes(q))
      );
    }
    if (sortCol) {
      list = [...list].sort((a, b) => {
        const av = a[sortCol];
        const bv = b[sortCol];
        const an = Number(av);
        const bn = Number(bv);
        let cmp = 0;
        if (!Number.isNaN(an) && !Number.isNaN(bn) && av !== '' && bv !== '') {
          cmp = an - bn;
        } else {
          cmp = String(av ?? '').localeCompare(String(bv ?? ''));
        }
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return list.slice(0, maxRows);
  }, [rows, columns, query, sortCol, sortDir, maxRows]);

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  if (!rows.length) {
    return (
      <div className="glass-card text-center text-slate-500 dark:text-slate-400 py-10">
        No rows available to display.
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredRows.length} of {rows.length} rows
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter records..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-slate-700/60">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-100/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700">
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer select-none hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="inline-flex items-center gap-1.5">
                    {col}
                    {sortCol === col &&
                      (sortDir === 'asc' ? (
                        <FiArrowUp className="w-3.5 h-3.5 text-blue-500" />
                      ) : (
                        <FiArrowDown className="w-3.5 h-3.5 text-blue-500" />
                      ))}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
            {filteredRows.map((row, idx) => (
              <tr
                key={idx}
                className="hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition-colors"
              >
                {columns.map((col) => {
                  const val = row[col];
                  const formatted =
                    typeof val === 'number'
                      ? Number.isInteger(val)
                        ? val.toLocaleString()
                        : val.toLocaleString(undefined, { maximumFractionDigits: 2 })
                      : String(val ?? '—');
                  return (
                    <td
                      key={col}
                      className="px-4 py-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap"
                    >
                      {formatted}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;

import * as XLSX from 'xlsx';

export const SAMPLE_DATASETS = [
  {
    id: 'sample-saas-growth',
    name: 'SaaS Revenue & Growth 2026',
    originalName: 'saas_revenue_growth_2026.csv',
    fileType: 'csv',
    fileSize: 2840,
    isSample: true,
    rows: [
      { Month: 'Jan', Region: 'North America', Plan: 'Enterprise', Revenue: 148000, Users: 1240, ChurnRate: 1.8, Conversion: 6.2 },
      { Month: 'Jan', Region: 'Europe', Plan: 'Pro', Revenue: 76000, Users: 980, ChurnRate: 2.4, Conversion: 5.1 },
      { Month: 'Feb', Region: 'North America', Plan: 'Enterprise', Revenue: 162000, Users: 1365, ChurnRate: 1.6, Conversion: 6.5 },
      { Month: 'Feb', Region: 'Asia-Pacific', Plan: 'Starter', Revenue: 42000, Users: 1120, ChurnRate: 3.1, Conversion: 4.3 },
      { Month: 'Mar', Region: 'Europe', Plan: 'Enterprise', Revenue: 129000, Users: 1090, ChurnRate: 1.9, Conversion: 5.9 },
      { Month: 'Mar', Region: 'North America', Plan: 'Pro', Revenue: 98000, Users: 1410, ChurnRate: 2.1, Conversion: 5.8 },
      { Month: 'Apr', Region: 'North America', Plan: 'Enterprise', Revenue: 184000, Users: 1580, ChurnRate: 1.5, Conversion: 6.9 },
      { Month: 'Apr', Region: 'Asia-Pacific', Plan: 'Pro', Revenue: 69000, Users: 1280, ChurnRate: 2.5, Conversion: 4.9 },
      { Month: 'May', Region: 'Europe', Plan: 'Pro', Revenue: 94000, Users: 1340, ChurnRate: 2.0, Conversion: 5.6 },
      { Month: 'May', Region: 'Latin America', Plan: 'Starter', Revenue: 31000, Users: 760, ChurnRate: 3.4, Conversion: 3.9 },
      { Month: 'Jun', Region: 'North America', Plan: 'Enterprise', Revenue: 205000, Users: 1790, ChurnRate: 1.4, Conversion: 7.4 },
      { Month: 'Jun', Region: 'Asia-Pacific', Plan: 'Enterprise', Revenue: 118000, Users: 980, ChurnRate: 1.7, Conversion: 6.1 },
      { Month: 'Jul', Region: 'Europe', Plan: 'Enterprise', Revenue: 142000, Users: 1210, ChurnRate: 1.6, Conversion: 6.3 },
      { Month: 'Jul', Region: 'North America', Plan: 'Pro', Revenue: 114000, Users: 1620, ChurnRate: 1.9, Conversion: 6.0 },
      { Month: 'Aug', Region: 'Asia-Pacific', Plan: 'Pro', Revenue: 86000, Users: 1470, ChurnRate: 2.2, Conversion: 5.2 },
      { Month: 'Aug', Region: 'Latin America', Plan: 'Pro', Revenue: 48000, Users: 890, ChurnRate: 2.8, Conversion: 4.4 },
      { Month: 'Sep', Region: 'North America', Plan: 'Enterprise', Revenue: 229000, Users: 1960, ChurnRate: 1.3, Conversion: 7.8 },
      { Month: 'Sep', Region: 'Europe', Plan: 'Pro', Revenue: 109000, Users: 1490, ChurnRate: 1.8, Conversion: 5.9 },
      { Month: 'Oct', Region: 'Asia-Pacific', Plan: 'Enterprise', Revenue: 139000, Users: 1150, ChurnRate: 1.5, Conversion: 6.4 },
      { Month: 'Oct', Region: 'North America', Plan: 'Pro', Revenue: 126000, Users: 1740, ChurnRate: 1.8, Conversion: 6.2 },
      { Month: 'Nov', Region: 'Europe', Plan: 'Enterprise', Revenue: 158000, Users: 1320, ChurnRate: 1.5, Conversion: 6.7 },
      { Month: 'Nov', Region: 'Latin America', Plan: 'Starter', Revenue: 39000, Users: 910, ChurnRate: 3.0, Conversion: 4.2 },
      { Month: 'Dec', Region: 'North America', Plan: 'Enterprise', Revenue: 254000, Users: 2180, ChurnRate: 1.2, Conversion: 8.1 },
      { Month: 'Dec', Region: 'Asia-Pacific', Plan: 'Enterprise', Revenue: 156000, Users: 1310, ChurnRate: 1.4, Conversion: 6.8 },
    ],
  },
  {
    id: 'sample-ecommerce',
    name: 'E-Commerce Sales Performance',
    originalName: 'ecommerce_sales_q4.csv',
    fileType: 'csv',
    fileSize: 2190,
    isSample: true,
    rows: [
      { Category: 'Electronics', Channel: 'Web', Orders: 420, Revenue: 168000, Profit: 42000, Rating: 4.6 },
      { Category: 'Apparel', Channel: 'Mobile', Orders: 680, Revenue: 61200, Profit: 24480, Rating: 4.4 },
      { Category: 'Home & Kitchen', Channel: 'Web', Orders: 310, Revenue: 49600, Profit: 15872, Rating: 4.7 },
      { Category: 'Beauty', Channel: 'Social', Orders: 540, Revenue: 37800, Profit: 18900, Rating: 4.8 },
      { Category: 'Sports', Channel: 'Mobile', Orders: 290, Revenue: 34800, Profit: 10440, Rating: 4.3 },
      { Category: 'Electronics', Channel: 'Mobile', Orders: 390, Revenue: 152100, Profit: 36504, Rating: 4.5 },
      { Category: 'Apparel', Channel: 'Web', Orders: 460, Revenue: 46000, Profit: 17480, Rating: 4.2 },
      { Category: 'Home & Kitchen', Channel: 'Social', Orders: 210, Revenue: 35700, Profit: 12138, Rating: 4.6 },
      { Category: 'Beauty', Channel: 'Mobile', Orders: 620, Revenue: 46500, Profit: 23250, Rating: 4.9 },
      { Category: 'Books & Media', Channel: 'Web', Orders: 510, Revenue: 15300, Profit: 6120, Rating: 4.7 },
      { Category: 'Sports', Channel: 'Web', Orders: 260, Revenue: 33800, Profit: 10816, Rating: 4.4 },
      { Category: 'Electronics', Channel: 'Social', Orders: 180, Revenue: 75600, Profit: 18144, Rating: 4.5 },
    ],
  },
  {
    id: 'sample-marketing-roi',
    name: 'Marketing Campaign ROI',
    originalName: 'marketing_campaigns_2026.csv',
    fileType: 'csv',
    fileSize: 1840,
    isSample: true,
    rows: [
      { Campaign: 'Search Brand', Channel: 'Google Ads', Spend: 14500, Leads: 620, Conversions: 118, Revenue: 94400 },
      { Campaign: 'AI Launch Video', Channel: 'YouTube', Spend: 22000, Leads: 890, Conversions: 92, Revenue: 78200 },
      { Campaign: 'B2B Executive', Channel: 'LinkedIn', Spend: 19000, Leads: 340, Conversions: 76, Revenue: 121600 },
      { Campaign: 'Retargeting Q3', Channel: 'Meta', Spend: 11500, Leads: 510, Conversions: 104, Revenue: 72800 },
      { Campaign: 'Newsletter Sponsor', Channel: 'Email', Spend: 6000, Leads: 430, Conversions: 89, Revenue: 66750 },
      { Campaign: 'Webinar Funnel', Channel: 'LinkedIn', Spend: 12500, Leads: 280, Conversions: 61, Revenue: 91500 },
      { Campaign: 'Product Hunt Push', Channel: 'Community', Spend: 3200, Leads: 740, Conversions: 95, Revenue: 57000 },
      { Campaign: 'SEO Content Hub', Channel: 'Organic', Spend: 8500, Leads: 1120, Conversions: 142, Revenue: 113600 },
    ],
  },
];

const normalizeCellValue = (raw) => {
  if (raw === null || raw === undefined) return '';
  if (raw instanceof Date) return raw.toISOString().split('T')[0];
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : '';
  if (typeof raw === 'boolean') return String(raw);
  if (typeof raw === 'object') return JSON.stringify(raw);

  const str = String(raw).trim();
  if (str === '') return '';

  // Support accounting negatives like (1,234.50) and currencies/percentages like $1,234.56 or 45%
  const isParenNeg = /^\([$\u20ac\u00a3\u20b9]?\s*[\d,]+(\.\d+)?\s*%?\)$/.test(str);
  const cleaned = str.replace(/[()$\u20ac\u00a3\u20b9,%\s]/g, '');
  if (cleaned !== '' && /^-?\d+(\.\d+)?$/.test(cleaned)) {
    const num = Number(cleaned);
    if (Number.isFinite(num)) return isParenNeg ? -Math.abs(num) : num;
  }
  return str;
};

const detectDelimiter = (sampleText, ext) => {
  if (ext === 'tsv') return '\t';
  const lines = sampleText.split(/\r?\n/).slice(0, 5).filter((l) => l.trim().length > 0);
  if (!lines.length) return ',';
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = lines.map((line) => {
      let inQ = false;
      let count = 0;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') inQ = !inQ;
        else if (line[i] === delim && !inQ) count++;
      }
      return count;
    });
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    if (avg > bestScore) {
      bestScore = avg;
      best = delim;
    }
  }
  return bestScore > 0 ? best : ',';
};

// RFC-4180 compliant parser supporting quoted multiline cells and escaped quotes
const parseDelimitedTable = (text, delimiter = ',') => {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field);
  if (row.some((cell) => cell.trim() !== '')) rows.push(row);
  return rows;
};

const normalizeObjectRows = (rawRows) => {
  if (!Array.isArray(rawRows) || rawRows.length === 0) {
    throw new Error('The uploaded dataset contains no rows.');
  }
  const keySet = new Set();
  rawRows.slice(0, 200).forEach((r) => {
    if (r && typeof r === 'object' && !Array.isArray(r)) {
      Object.keys(r).forEach((k) => keySet.add(k));
    }
  });
  const keys = Array.from(keySet);
  if (!keys.length) {
    throw new Error('Could not detect any columns in the uploaded dataset.');
  }
  return rawRows
    .filter((r) => r && typeof r === 'object' && !Array.isArray(r))
    .map((r) => {
      const obj = {};
      keys.forEach((k) => {
        obj[k] = normalizeCellValue(r[k]);
      });
      return obj;
    });
};

export const parseUploadedFile = async (file) => {
  const ext = (file.name.split('.').pop() || '').toLowerCase();

  if (['xlsx', 'xls', 'ods'].includes(ext)) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
    const sheetName = workbook.SheetNames.find((name) => {
      const ws = workbook.Sheets[name];
      return ws && XLSX.utils.sheet_to_json(ws, { defval: '' }).length > 0;
    });
    if (!sheetName) {
      throw new Error('The Excel workbook appears to be empty.');
    }
    const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });
    return { rows: normalizeObjectRows(rawRows), ext };
  }

  if (ext === 'json') {
    const text = await file.text();
    let parsed;
    try {
      parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch {
      throw new Error('Invalid JSON file. Please check the file syntax and try again.');
    }
    let rawRows = [];
    if (Array.isArray(parsed)) {
      rawRows = parsed;
    } else if (parsed && typeof parsed === 'object') {
      const arrayProp = Object.values(parsed).find((v) => Array.isArray(v) && v.length > 0 && typeof v[0] === 'object');
      rawRows = arrayProp || [parsed];
    }
    return { rows: normalizeObjectRows(rawRows), ext };
  }

  if (!['csv', 'tsv', 'txt', ''].includes(ext)) {
    throw new Error(`Unsupported file format ".${ext}". Please upload CSV, TSV, JSON, or Excel (.xlsx / .xls).`);
  }

  const text = (await file.text()).replace(/^\uFEFF/, '');
  if (!text.trim()) {
    throw new Error('The uploaded file is empty.');
  }

  const delimiter = detectDelimiter(text.slice(0, 4096), ext);
  const matrix = parseDelimitedTable(text, delimiter);
  if (matrix.length < 2) {
    throw new Error('File must include a header row and at least one data row.');
  }

  const seenHeaders = {};
  const headers = matrix[0].map((h, i) => {
    const base = String(h || '').trim() || `Column_${i + 1}`;
    if (seenHeaders[base]) {
      seenHeaders[base] += 1;
      return `${base}_${seenHeaders[base]}`;
    }
    seenHeaders[base] = 1;
    return base;
  });

  const rows = matrix.slice(1).map((vals) => {
    const row = {};
    headers.forEach((h, i) => {
      row[h] = normalizeCellValue(vals[i] ?? '');
    });
    return row;
  });

  return { rows, ext: ext || 'csv' };
};

export const computePearson = (xs, ys) => {
  const pairs = [];
  for (let i = 0; i < Math.min(xs.length, ys.length); i++) {
    const x = Number(xs[i]);
    const y = Number(ys[i]);
    if (!Number.isNaN(x) && !Number.isNaN(y)) pairs.push([x, y]);
  }
  if (pairs.length < 3) return 0;
  const meanX = pairs.reduce((s, p) => s + p[0], 0) / pairs.length;
  const meanY = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (const [x, y] of pairs) {
    const dx = x - meanX;
    const dy = y - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : Number((num / den).toFixed(2));
};

export const analyzeDatasetRows = (rows, meta = {}) => {
  const colNames = rows.length > 0 ? Object.keys(rows[0]) : [];
  let missingCells = 0;
  const seen = new Set();
  let duplicateRows = 0;

  const scanLimit = Math.min(rows.length, 5000);
  for (let i = 0; i < scanLimit; i++) {
    const k = JSON.stringify(rows[i]);
    if (seen.has(k)) duplicateRows++;
    else seen.add(k);
  }

  const columns = colNames.map((name) => {
    const values = rows.map((r) => r[name]);
    const nonNull = values.filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
    const nullCount = values.length - nonNull.length;
    missingCells += nullCount;
    const uniqueCount = new Set(nonNull.map((v) => String(v))).size;
    const nums = nonNull.map((v) => Number(v)).filter((n) => !Number.isNaN(n));
    const isNumeric = nonNull.length > 0 && nums.length / nonNull.length >= 0.8;

    if (isNumeric) {
      const sorted = [...nums].sort((a, b) => a - b);
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const mid = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
      const variance = nums.reduce((acc, n) => acc + (n - mean) ** 2, 0) / nums.length;
      return {
        name,
        type: 'numeric',
        nullCount,
        uniqueCount,
        min: Number(sorted[0].toFixed(2)),
        max: Number(sorted[sorted.length - 1].toFixed(2)),
        mean: Number(mean.toFixed(2)),
        median: Number(median.toFixed(2)),
        stdDev: Number(Math.sqrt(variance).toFixed(2)),
        sum: Number(sum.toFixed(2)),
        topValues: [],
      };
    }

    const freq = {};
    nonNull.forEach((v) => {
      const k = String(v);
      freq[k] = (freq[k] || 0) + 1;
    });
    const topValues = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, count]) => ({ label, count }));

    return {
      name,
      type: 'categorical',
      nullCount,
      uniqueCount,
      topValues,
    };
  });

  const numericColumns = columns.filter((c) => c.type === 'numeric');
  const categoricalColumns = columns.filter((c) => c.type === 'categorical');
  const totalCells = rows.length * colNames.length;
  const qualityScore = totalCells > 0 ? Math.max(0, Math.round(((totalCells - missingCells) / totalCells) * 100)) : 100;

  const correlations = [];
  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = i + 1; j < numericColumns.length; j++) {
      const a = numericColumns[i].name;
      const b = numericColumns[j].name;
      const value = computePearson(
        rows.map((r) => r[a]),
        rows.map((r) => r[b])
      );
      correlations.push({ a, b, value });
    }
  }
  correlations.sort((x, y) => Math.abs(y.value) - Math.abs(x.value));

  const insights = [
    `Analyzed ${rows.length.toLocaleString()} records across ${colNames.length} columns (${numericColumns.length} numeric, ${categoricalColumns.length} categorical).`,
    `Data completeness score is ${qualityScore}% with ${missingCells} missing cell(s) and ${duplicateRows} duplicate row(s).`,
  ];

  if (numericColumns.length > 0) {
    const primary = numericColumns[0];
    insights.push(
      `Primary metric "${primary.name}" totals ${primary.sum.toLocaleString()} (avg ${primary.mean.toLocaleString()}, peak ${primary.max.toLocaleString()}).`
    );
  }
  if (correlations.length > 0 && Math.abs(correlations[0].value) >= 0.4) {
    const top = correlations[0];
    insights.push(
      `Strongest relationship: "${top.a}" vs "${top.b}" (r = ${top.value > 0 ? '+' : ''}${top.value}).`
    );
  } else if (categoricalColumns.length > 0 && categoricalColumns[0].topValues.length > 0) {
    const top = categoricalColumns[0].topValues[0];
    insights.push(`Leading "${categoricalColumns[0].name}" segment is "${top.label}" (${top.count} rows).`);
  }

  return {
    _id: meta.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: meta.name || 'Uploaded Dataset',
    originalName: meta.originalName || 'dataset.csv',
    fileType: meta.fileType || 'csv',
    fileSize: meta.fileSize || 0,
    isSample: Boolean(meta.isSample),
    createdAt: meta.createdAt || new Date().toISOString(),
    rowCount: rows.length,
    columnCount: colNames.length,
    columns,
    summary: { missingCells, duplicateRows, qualityScore },
    insights,
    sampleRows: rows.slice(0, 150),
    analysis: {
      numericColumns: numericColumns.map((c) => c.name),
      categoricalColumns: categoricalColumns.map((c) => c.name),
      correlations: correlations.slice(0, 10),
    },
  };
};

export const generateInitialDatasets = () =>
  SAMPLE_DATASETS.map((ds) =>
    analyzeDatasetRows(ds.rows, {
      id: ds.id,
      name: ds.name,
      originalName: ds.originalName,
      fileType: ds.fileType,
      fileSize: ds.fileSize,
      isSample: true,
    })
  );

export const groupSumBy = (rows, groupCol, valueCol) => {
  const map = new Map();
  rows.forEach((r) => {
    const key = String(r[groupCol] ?? 'Unknown');
    const val = Number(r[valueCol]);
    if (!Number.isNaN(val)) {
      map.set(key, (map.get(key) || 0) + val);
    }
  });
  return Array.from(map.entries()).map(([label, value]) => ({
    label,
    value: Number(value.toFixed(2)),
  }));
};

export const generateLocalAiReply = (dataset, question) => {
  const q = question.toLowerCase();
  const numeric = (dataset.columns || []).filter((c) => c.type === 'numeric');
  const categorical = (dataset.columns || []).filter((c) => c.type === 'categorical');
  const rows = dataset.sampleRows || [];
  const correlations = dataset.analysis?.correlations || [];

  // Executive summary
  if (q.includes('summary') || q.includes('overview') || q.includes('executive') || q.includes('insight')) {
    const table = numeric
      .slice(0, 5)
      .map(
        (c) =>
          `| **${c.name}** | ${c.sum.toLocaleString()} | ${c.mean.toLocaleString()} | ${c.min.toLocaleString()} | ${c.max.toLocaleString()} |`
      )
      .join('\n');

    return `### Executive Summary — ${dataset.name}

Analyzed **${dataset.rowCount.toLocaleString()} records** across **${dataset.columnCount} columns** with a **${dataset.summary?.qualityScore ?? 100}%** data quality score.

${
  table
    ? `| Metric | Total | Average | Min | Max |\n| :--- | :--- | :--- | :--- | :--- |\n${table}`
    : ''
}

#### Key Takeaways
${(dataset.insights || []).map((i) => `- ${i}`).join('\n')}

${
  categorical.length > 0 && numeric.length > 0
    ? (() => {
        const grouped = groupSumBy(rows, categorical[0].name, numeric[0].name).sort((a, b) => b.value - a.value);
        if (!grouped.length) return '';
        return `\n> **Top Performer:** **${grouped[0].label}** leads \`${numeric[0].name}\` with **${grouped[0].value.toLocaleString()}**.`;
      })()
    : ''
}`;
  }

  // Correlation query
  if (q.includes('correlat') || q.includes('relation') || q.includes('driver') || q.includes('impact')) {
    if (!correlations.length) {
      return `### Correlation Analysis\n\nNeed at least two numeric columns in **${dataset.name}** to compute correlations.`;
    }
    const table = correlations
      .slice(0, 6)
      .map((c) => {
        const strength =
          Math.abs(c.value) >= 0.7 ? 'Strong' : Math.abs(c.value) >= 0.4 ? 'Moderate' : 'Weak';
        const direction = c.value >= 0 ? 'Positive' : 'Negative';
        return `| \`${c.a}\` × \`${c.b}\` | **${c.value > 0 ? '+' : ''}${c.value}** | ${strength} ${direction} |`;
      })
      .join('\n');

    return `### Metric Correlations in ${dataset.name}

| Variable Pair | Pearson r | Relationship |
| :--- | :--- | :--- |
${table}

**Interpretation:** Values close to **+1.0** move together strongly, while values near **-1.0** move inversely (e.g., higher retention correlates with lower churn).`;
  }

  // Data quality query
  if (q.includes('quality') || q.includes('missing') || q.includes('null') || q.includes('duplicate') || q.includes('clean')) {
    const withNulls = (dataset.columns || []).filter((c) => c.nullCount > 0);
    return `### Data Quality Audit — ${dataset.name}

- **Completeness Score:** **${dataset.summary?.qualityScore ?? 100}%**
- **Missing Cells:** ${dataset.summary?.missingCells ?? 0}
- **Duplicate Rows:** ${dataset.summary?.duplicateRows ?? 0}

${
  withNulls.length > 0
    ? `#### Columns Requiring Cleanup\n${withNulls.map((c) => `- **${c.name}**: ${c.nullCount} missing value(s)`).join('\n')}`
    : 'All columns are **100% populated** with zero missing values detected.'
}

#### Recommended Next Steps
1. Standardize categorical labels before executive reporting.
2. Check extreme min/max values for potential outliers in numeric fields.
3. Export a clean report directly from the **Dashboard**.`;
  }

  // Top/best/segment query
  if (q.includes('top') || q.includes('best') || q.includes('highest') || q.includes('rank') || q.includes('segment') || q.includes('breakdown')) {
    if (categorical.length > 0 && numeric.length > 0) {
      const targetNum = numeric.find((c) => q.includes(c.name.toLowerCase())) || numeric[0];
      const targetCat = categorical.find((c) => q.includes(c.name.toLowerCase())) || categorical[0];
      const grouped = groupSumBy(rows, targetCat.name, targetNum.name).sort((a, b) => b.value - a.value);
      const total = grouped.reduce((s, g) => s + g.value, 0) || 1;
      const rowsMd = grouped
        .slice(0, 6)
        .map(
          (g, idx) =>
            `| ${idx + 1} | **${g.label}** | ${g.value.toLocaleString()} | ${((g.value / total) * 100).toFixed(1)}% |`
        )
        .join('\n');

      return `### Top **${targetCat.name}** by **${targetNum.name}**

| Rank | ${targetCat.name} | Total ${targetNum.name} | Share |
| :--- | :--- | :--- | :--- |
${rowsMd}

> **${grouped[0]?.label}** accounts for **${((grouped[0]?.value / total) * 100).toFixed(1)}%** of total \`${targetNum.name}\`.`;
    }
  }

  // Trend / recommendation query
  if (q.includes('trend') || q.includes('growth') || q.includes('forecast') || q.includes('recommend')) {
    const primary = numeric[0];
    if (primary && rows.length >= 4) {
      const vals = rows.map((r) => Number(r[primary.name])).filter((n) => !Number.isNaN(n));
      const half = Math.floor(vals.length / 2);
      const firstHalfAvg = vals.slice(0, half).reduce((a, b) => a + b, 0) / half;
      const secondHalfAvg = vals.slice(half).reduce((a, b) => a + b, 0) / (vals.length - half);
      const pct = firstHalfAvg !== 0 ? ((secondHalfAvg - firstHalfAvg) / Math.abs(firstHalfAvg)) * 100 : 0;

      return `### Trend & Actionable Recommendations

Comparing the **first half** vs **second half** of **${dataset.name}**:
- **${primary.name}** shifted from an average of **${firstHalfAvg.toFixed(1)}** to **${secondHalfAvg.toFixed(1)}** (**${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%**).
- Range observed: **${primary.min.toLocaleString()}** → **${primary.max.toLocaleString()}**.

#### Strategic Recommendations
1. **Double down on leading segments** driving above-average \`${primary.name}\`.
2. **Investigate low-performing records** below the median (**${primary.median.toLocaleString()}**).
3. ${
        correlations.length > 0
          ? `**Monitor \`${correlations[0].a}\` and \`${correlations[0].b}\`** — they exhibit the strongest correlation (**r = ${correlations[0].value}**).`
          : '**Track recurring KPIs monthly** by uploading updated snapshots.'
      }`;
    }
  }

  // Column-specific match
  const matchedCol = (dataset.columns || []).find((c) => q.includes(c.name.toLowerCase()));
  if (matchedCol) {
    if (matchedCol.type === 'numeric') {
      return `### Deep Dive: \`${matchedCol.name}\`

| Statistic | Value |
| :--- | :--- |
| **Total Sum** | ${matchedCol.sum.toLocaleString()} |
| **Average (Mean)** | ${matchedCol.mean.toLocaleString()} |
| **Median** | ${matchedCol.median.toLocaleString()} |
| **Std. Deviation** | ${(matchedCol.stdDev ?? 0).toLocaleString()} |
| **Minimum** | ${matchedCol.min.toLocaleString()} |
| **Maximum** | ${matchedCol.max.toLocaleString()} |
| **Unique Values** | ${matchedCol.uniqueCount} |
| **Missing Values** | ${matchedCol.nullCount} |`;
    }
    const vals = (matchedCol.topValues || [])
      .map((t, i) => `${i + 1}. **${t.label}** — ${t.count} records`)
      .join('\n');
    return `### Breakdown: \`${matchedCol.name}\`\n\n**${matchedCol.uniqueCount} unique categories** found:\n\n${vals}`;
  }

  // Default smart reply
  return `### Analysis of **${dataset.name}**

Here is a quick snapshot for your question (*"${question}"*):

${(dataset.insights || []).map((i) => `- ${i}`).join('\n')}

**Available Metrics:** ${numeric.map((c) => `\`${c.name}\``).join(', ') || 'None'}
**Available Dimensions:** ${categorical.map((c) => `\`${c.name}\``).join(', ') || 'None'}

> Try asking: *"Give me an executive summary"*, *"What are the strongest correlations?"*, *"Top segments by ${numeric[0]?.name || 'metric'}"*, or *"Audit data quality"*.`;
};

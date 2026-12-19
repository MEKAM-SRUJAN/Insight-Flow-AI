const fs = require('fs');
const path = require('path');
const Dataset = require('../models/Dataset');
const ChatMessage = require('../models/ChatMessage');

const parseCsvLine = (line) => {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const parseCsvFallback = (buffer) => {
  const text = buffer.toString('utf-8').replace(/^\uFEFF/, '').trim();
  if (!text) return [];
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      const raw = values[idx] ?? '';
      const num = Number(raw);
      row[h || `col_${idx + 1}`] = raw !== '' && !Number.isNaN(num) ? num : raw;
    });
    return row;
  });
};

const analyzeRowsFallback = (rows) => {
  if (!rows || rows.length === 0) {
    return {
      rowCount: 0,
      columnCount: 0,
      columns: [],
      summary: { missingCells: 0, duplicateRows: 0, qualityScore: 100 },
      insights: ['No rows were found in the uploaded dataset.'],
      sampleRows: [],
      analysis: { numericColumns: [], categoricalColumns: [], charts: {} },
    };
  }

  const colNames = Object.keys(rows[0]);
  let missingCells = 0;
  const seen = new Set();
  let duplicateRows = 0;
  rows.forEach((r) => {
    const key = JSON.stringify(r);
    if (seen.has(key)) duplicateRows++;
    else seen.add(key);
  });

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
      return {
        name,
        type: 'numeric',
        nullCount,
        uniqueCount,
        min: Number(sorted[0].toFixed(2)),
        max: Number(sorted[sorted.length - 1].toFixed(2)),
        mean: Number(mean.toFixed(2)),
        median: Number(median.toFixed(2)),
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

  const totalCells = rows.length * colNames.length;
  const qualityScore = totalCells > 0 ? Math.max(0, Math.round(((totalCells - missingCells) / totalCells) * 100)) : 100;
  const numericColumns = columns.filter((c) => c.type === 'numeric');
  const categoricalColumns = columns.filter((c) => c.type === 'categorical');

  const insights = [
    `Dataset contains ${rows.length.toLocaleString()} records across ${colNames.length} columns (${numericColumns.length} numeric, ${categoricalColumns.length} categorical).`,
    `Overall data completeness score is ${qualityScore}% with ${missingCells} missing cell(s) and ${duplicateRows} duplicate row(s).`,
  ];

  if (numericColumns.length > 0) {
    const primary = numericColumns[0];
    insights.push(
      `Primary metric "${primary.name}" averages ${primary.mean.toLocaleString()} (range: ${primary.min.toLocaleString()} to ${primary.max.toLocaleString()}, total: ${primary.sum.toLocaleString()}).`
    );
  }
  if (categoricalColumns.length > 0 && categoricalColumns[0].topValues.length > 0) {
    const cat = categoricalColumns[0];
    const top = cat.topValues[0];
    insights.push(`Top "${cat.name}" segment is "${top.label}" with ${top.count} record(s).`);
  }

  return {
    rowCount: rows.length,
    columnCount: colNames.length,
    columns,
    summary: { missingCells, duplicateRows, qualityScore },
    insights,
    sampleRows: rows.slice(0, 100),
    analysis: {
      numericColumns: numericColumns.map((c) => c.name),
      categoricalColumns: categoricalColumns.map((c) => c.name),
    },
  };
};

const callPythonService = async (fileBuffer, originalName, mimeType) => {
  const pythonUrl = process.env.PYTHON_SERVICE_URL;
  if (!pythonUrl) return null;

  try {
    const form = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType || 'text/csv' });
    form.append('file', blob, originalName);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const response = await fetch(`${pythonUrl.replace(/\/$/, '')}/analyze`, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
};

// @desc    Upload and analyze dataset
// @route   POST /api/datasets/upload
// @access  Private
const uploadDataset = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a CSV, Excel, or JSON file.' });
    }

    const { originalname, mimetype, size, buffer } = req.file;
    const ext = path.extname(originalname).replace('.', '').toLowerCase() || 'csv';
    const baseName = req.body.name || path.basename(originalname, path.extname(originalname));

    let analysisResult = await callPythonService(buffer, originalname, mimetype);

    if (!analysisResult) {
      let rows = [];
      if (ext === 'json') {
        const parsed = JSON.parse(buffer.toString('utf-8'));
        rows = Array.isArray(parsed) ? parsed : [parsed];
      } else if (ext === 'csv' || ext === 'tsv') {
        rows = parseCsvFallback(buffer);
      } else {
        return res.status(503).json({
          success: false,
          message: 'Excel parsing requires the Python analytics service to be running. Please upload CSV/JSON or start python-service.',
        });
      }
      analysisResult = analyzeRowsFallback(rows);
    }

    const dataset = await Dataset.create({
      user: req.user._id,
      name: baseName,
      originalName: originalname,
      fileType: ext,
      fileSize: size,
      rowCount: analysisResult.rowCount,
      columnCount: analysisResult.columnCount,
      columns: analysisResult.columns,
      summary: analysisResult.summary,
      insights: analysisResult.insights,
      sampleRows: (analysisResult.sampleRows || []).slice(0, 100),
      analysis: analysisResult.analysis || {},
    });

    res.status(201).json({ success: true, data: dataset });
  } catch (error) {
    console.error('Upload dataset error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to analyze dataset' });
  }
};

// @desc    Get user's datasets
// @route   GET /api/datasets
// @access  Private
const getDatasets = async (req, res) => {
  try {
    const datasets = await Dataset.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: datasets });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single dataset
// @route   GET /api/datasets/:id
// @access  Private
const getDatasetById = async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.id, user: req.user._id });
    if (!dataset) {
      return res.status(404).json({ success: false, message: 'Dataset not found' });
    }
    res.json({ success: true, data: dataset });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete dataset
// @route   DELETE /api/datasets/:id
// @access  Private
const deleteDataset = async (req, res) => {
  try {
    const dataset = await Dataset.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!dataset) {
      return res.status(404).json({ success: false, message: 'Dataset not found' });
    }
    await ChatMessage.deleteMany({ dataset: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Dataset deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  uploadDataset,
  getDatasets,
  getDatasetById,
  deleteDataset,
};

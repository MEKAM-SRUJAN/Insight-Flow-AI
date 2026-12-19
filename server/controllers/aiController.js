const Dataset = require('../models/Dataset');
const ChatMessage = require('../models/ChatMessage');

const buildDatasetContext = (dataset) => {
  const columnSummary = (dataset.columns || [])
    .map((c) => {
      if (c.type === 'numeric') {
        return `- ${c.name} (numeric): min=${c.min}, max=${c.max}, mean=${c.mean}, median=${c.median}, sum=${c.sum}, nulls=${c.nullCount}`;
      }
      const tops = (c.topValues || []).slice(0, 4).map((t) => `${t.label} (${t.count})`).join(', ');
      return `- ${c.name} (categorical): unique=${c.uniqueCount}, nulls=${c.nullCount}, top=[${tops}]`;
    })
    .join('\n');

  const samplePreview = JSON.stringify((dataset.sampleRows || []).slice(0, 8), null, 2);

  return `Dataset Name: ${dataset.name}
Rows: ${dataset.rowCount} | Columns: ${dataset.columnCount}
Quality Score: ${dataset.summary?.qualityScore ?? 100}%
Missing Cells: ${dataset.summary?.missingCells ?? 0} | Duplicates: ${dataset.summary?.duplicateRows ?? 0}

Columns:
${columnSummary}

Key Insights:
${(dataset.insights || []).map((i) => `- ${i}`).join('\n')}

Sample Rows (first 8):
${samplePreview}`;
};

const generateStatisticalFallback = (dataset, question) => {
  const q = question.toLowerCase();
  const numeric = (dataset.columns || []).filter((c) => c.type === 'numeric');
  const categorical = (dataset.columns || []).filter((c) => c.type === 'categorical');

  if (q.includes('summary') || q.includes('overview') || q.includes('executive')) {
    const rows = numeric
      .slice(0, 5)
      .map((c) => `| **${c.name}** | ${c.mean?.toLocaleString() ?? '-'} | ${c.min?.toLocaleString() ?? '-'} | ${c.max?.toLocaleString() ?? '-'} | ${c.sum?.toLocaleString() ?? '-'} |`)
      .join('\n');

    return `### Executive Summary: ${dataset.name}

Your dataset contains **${dataset.rowCount.toLocaleString()} rows** and **${dataset.columnCount} columns** with a data quality score of **${dataset.summary?.qualityScore ?? 100}%**.

${rows ? `| Metric | Average | Min | Max | Total |\n| :--- | :--- | :--- | :--- | :--- |\n${rows}` : ''}

**Key Highlights:**
${(dataset.insights || []).map((i) => `- ${i}`).join('\n')}`;
  }

  if (/\b(data quality|quality audit|missing value|missing cell|missing data|null|blank|duplicate|clean data)\b/i.test(q)) {
    const issues = (dataset.columns || []).filter((c) => c.nullCount > 0);
    return `### Data Quality Audit

- **Completeness Score:** **${dataset.summary?.qualityScore ?? 100}%**
- **Missing Cells:** ${dataset.summary?.missingCells ?? 0}
- **Duplicate Rows:** ${dataset.summary?.duplicateRows ?? 0}

${
  issues.length > 0
    ? `**Columns with missing values:**\n${issues.map((c) => `- **${c.name}**: ${c.nullCount} missing`).join('\n')}`
    : 'Great news! No missing values were detected across any column.'
}`;
  }

  if (q.includes('top') || q.includes('best') || q.includes('segment') || q.includes('category')) {
    if (categorical.length === 0) {
      return `### Segment Breakdown\n\nNo categorical columns were detected in **${dataset.name}**. Try asking for a summary or numeric comparison instead.`;
    }
    const sections = categorical.slice(0, 3).map((cat) => {
      const list = (cat.topValues || [])
        .map((t, idx) => `${idx + 1}. **${t.label}** — ${t.count} records`)
        .join('\n');
      return `#### ${cat.name}\n${list}`;
    });
    return `### Top Categories & Segments\n\n${sections.join('\n\n')}`;
  }

  const matchedCol = (dataset.columns || []).find((c) => q.includes(c.name.toLowerCase()));
  if (matchedCol && matchedCol.type === 'numeric') {
    return `### Analysis of **${matchedCol.name}**

| Stat | Value |
| :--- | :--- |
| **Average (Mean)** | ${matchedCol.mean?.toLocaleString() ?? '-'} |
| **Median** | ${matchedCol.median?.toLocaleString() ?? '-'} |
| **Minimum** | ${matchedCol.min?.toLocaleString() ?? '-'} |
| **Maximum** | ${matchedCol.max?.toLocaleString() ?? '-'} |
| **Total Sum** | ${matchedCol.sum?.toLocaleString() ?? '-'} |
| **Missing Values** | ${matchedCol.nullCount ?? 0} |`;
  }

  return `### InsightFlow Analysis

Based on **${dataset.name}** (**${dataset.rowCount.toLocaleString()} rows × ${dataset.columnCount} columns**):

${(dataset.insights || []).map((i) => `- ${i}`).join('\n')}

${numeric.length > 0 ? `\n**Numeric Columns Available:** ${numeric.map((c) => `\`${c.name}\``).join(', ')}` : ''}
${categorical.length > 0 ? `\n**Categorical Columns Available:** ${categorical.map((c) => `\`${c.name}\``).join(', ')}` : ''}

> Tip: Ask about a specific column name, data quality, top categories, or request an executive summary.`;
};

const callOpenAI = async (systemPrompt, userPrompt) => {
  if (!process.env.OPENAI_API_KEY) return null;
  const OpenAI = require('openai');
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 900,
  });
  return completion.choices?.[0]?.message?.content || null;
};

const callGemini = async (systemPrompt, userPrompt) => {
  if (!process.env.GEMINI_API_KEY) return null;
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });
  const result = await model.generateContent(`${systemPrompt}\n\nUser Question: ${userPrompt}`);
  return result.response.text() || null;
};

// @desc    Ask AI about a dataset
// @route   POST /api/ai/chat
// @access  Private
const chatWithData = async (req, res) => {
  try {
    const { datasetId, message } = req.body;
    if (!datasetId || !message) {
      return res.status(400).json({ success: false, message: 'datasetId and message are required' });
    }

    const dataset = await Dataset.findOne({ _id: datasetId, user: req.user._id });
    if (!dataset) {
      return res.status(404).json({ success: false, message: 'Dataset not found' });
    }

    await ChatMessage.create({
      user: req.user._id,
      dataset: dataset._id,
      role: 'user',
      content: message,
      provider: 'user',
    });

    const context = buildDatasetContext(dataset);
    const systemPrompt = `You are InsightFlow AI, an expert data analyst assistant. Answer clearly using well-structured Markdown (headings, bullet points, concise tables, bold key metrics). Base every claim strictly on the provided dataset summary:\n\n${context}`;

    let reply = null;
    let provider = 'analyzer';

    if (process.env.OPENAI_API_KEY) {
      try {
        reply = await callOpenAI(systemPrompt, message);
        if (reply) provider = 'openai';
      } catch (err) {
        console.warn('OpenAI call failed, falling back:', err.message);
      }
    }

    if (!reply && process.env.GEMINI_API_KEY) {
      try {
        reply = await callGemini(systemPrompt, message);
        if (reply) provider = 'gemini';
      } catch (err) {
        console.warn('Gemini call failed, falling back:', err.message);
      }
    }

    if (!reply) {
      reply = generateStatisticalFallback(dataset, message);
    }

    const savedAssistant = await ChatMessage.create({
      user: req.user._id,
      dataset: dataset._id,
      role: 'assistant',
      content: reply,
      provider,
    });

    res.json({ success: true, data: savedAssistant });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate insight' });
  }
};

// @desc    Get chat history for dataset
// @route   GET /api/ai/history/:datasetId
// @access  Private
const getChatHistory = async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      user: req.user._id,
      dataset: req.params.datasetId,
    }).sort({ createdAt: 1 });
    res.json({ success: true, data: messages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Clear chat history for dataset
// @route   DELETE /api/ai/history/:datasetId
// @access  Private
const clearChatHistory = async (req, res) => {
  try {
    await ChatMessage.deleteMany({
      user: req.user._id,
      dataset: req.params.datasetId,
    });
    res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  chatWithData,
  getChatHistory,
  clearChatHistory,
};

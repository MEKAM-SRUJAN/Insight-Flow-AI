import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FiSend,
  FiTrash2,
  FiZap,
  FiCopy,
  FiCheck,
  FiDatabase,
} from 'react-icons/fi';
import { useData } from '../context/DataContext';

const Chat = () => {
  const { datasets, activeDataset, setActiveDatasetId, chatHistories, sendMessage, clearChat } = useData();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);

  const messages = activeDataset ? chatHistories[activeDataset._id] || [] : [];

  const firstNum = activeDataset?.columns?.find((c) => c.type === 'numeric')?.name || 'metric';
  const suggestions = [
    'How can I improve sales next month?',
    'Give me an executive summary',
    `Top segments by ${firstNum}`,
    'What are the strongest correlations?',
    'Audit data quality and missing values',
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const handleSend = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content || !activeDataset || sending) return;
    setInput('');
    setSending(true);
    try {
      await sendMessage(activeDataset._id, content);
    } finally {
      setSending(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 text-center">
        <FiDatabase className="w-10 h-10 text-blue-500 mx-auto mb-3" />
        <p className="text-slate-600 dark:text-slate-300">
          Upload or select a dataset first to start chatting with your data.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] min-h-[520px] glass-card p-0 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3 bg-white/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white shrink-0">
            <FiZap className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              Chatting with: {activeDataset.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeDataset.rowCount.toLocaleString()} rows • {activeDataset.columnCount} columns ready for Q&amp;A
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeDataset._id}
            onChange={(e) => setActiveDatasetId(e.target.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
          >
            {datasets.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => clearChat(activeDataset._id)}
            title="Clear conversation"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-blue-500/20 flex items-center justify-center mb-4">
              <FiZap className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
              Ask anything about {activeDataset.name}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Get instant markdown summaries, segment rankings, correlation breakdowns, and actionable recommendations.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <motion.div
                key={msg._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] md:max-w-[78%] rounded-2xl px-4 py-3 text-sm relative group ${
                    isUser
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                      : 'bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/70 text-slate-800 dark:text-slate-100 shadow-sm'
                  }`}
                >
                  {isUser ? (
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <>
                      <div className="ai-response">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                      <button
                        onClick={() => handleCopy(msg._id, msg.content)}
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 transition-opacity"
                        title="Copy answer"
                      >
                        {copiedId === msg._id ? (
                          <FiCheck className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <FiCopy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })
        )}

        {sending && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:150ms]" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Chips when chatting */}
      {messages.length > 0 && (
        <div className="px-5 py-2 flex items-center gap-2 overflow-x-auto border-t border-slate-200/50 dark:border-slate-800/60 bg-slate-50/60 dark:bg-slate-900/40">
          {suggestions.slice(0, 4).map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-500 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-4 border-t border-slate-200/70 dark:border-slate-700/60 bg-white/60 dark:bg-slate-900/60 flex items-center gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask a question about ${activeDataset.name}...`}
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm flex items-center gap-2 shadow-md shadow-blue-500/20 hover:opacity-95 disabled:opacity-50 transition-opacity"
        >
          <FiSend className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};

export default Chat;

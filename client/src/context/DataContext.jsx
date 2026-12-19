import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import {
  analyzeDatasetRows,
  generateInitialDatasets,
  generateLocalAiReply,
  parseUploadedFile,
} from '../utils/localAnalytics';

const DataContext = createContext();

const STORAGE_KEY = 'insightflow_datasets_v1';
const CHAT_STORAGE_KEY = 'insightflow_chats_v1';

export const DataProvider = ({ children }) => {
  const { user, backendOnline } = useAuth();

  const [datasets, setDatasets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return generateInitialDatasets();
  });

  const [activeDatasetId, setActiveDatasetId] = useState(() => datasets[0]?._id || null);

  const [chatHistories, setChatHistories] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Sync with backend when authenticated and online
  useEffect(() => {
    if (!backendOnline || user?.isDemo) return;
    api
      .get('/datasets')
      .then((res) => {
        const remote = res.data?.data || [];
        if (remote.length > 0) {
          setDatasets(remote);
          setActiveDatasetId(remote[0]._id);
        }
      })
      .catch(() => {
        // stay on local datasets silently
      });
  }, [backendOnline, user?.isDemo]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(datasets.slice(0, 10)));
    } catch {
      // quota exceeded — ignore gracefully
    }
  }, [datasets]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatHistories));
    } catch {
      // ignore
    }
  }, [chatHistories]);

  const activeDataset = datasets.find((d) => d._id === activeDatasetId) || datasets[0] || null;

  const uploadDataset = async (file, customName) => {
    if (backendOnline && !user?.isDemo) {
      const formData = new FormData();
      formData.append('file', file);
      if (customName) formData.append('name', customName);
      const res = await api.post('/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const created = res.data.data;
      setDatasets((prev) => [created, ...prev]);
      setActiveDatasetId(created._id);
      return created;
    }

    const { rows, ext } = await parseUploadedFile(file);
    const created = analyzeDatasetRows(rows, {
      name: customName || file.name.replace(/\.[^/.]+$/, ''),
      originalName: file.name,
      fileType: ext,
      fileSize: file.size,
      isSample: false,
    });
    setDatasets((prev) => [created, ...prev]);
    setActiveDatasetId(created._id);
    return created;
  };

  const deleteDataset = async (id) => {
    if (backendOnline && !user?.isDemo) {
      await api.delete(`/datasets/${id}`).catch(() => {});
    }
    setDatasets((prev) => {
      const next = prev.filter((d) => d._id !== id);
      if (activeDatasetId === id) {
        setActiveDatasetId(next[0]?._id || null);
      }
      return next;
    });
    setChatHistories((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const sendMessage = async (datasetId, content) => {
    const target = datasets.find((d) => d._id === datasetId);
    if (!target) return null;

    const userMsg = {
      _id: `u-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };

    setChatHistories((prev) => ({
      ...prev,
      [datasetId]: [...(prev[datasetId] || []), userMsg],
    }));

    if (backendOnline && !user?.isDemo && !target.isSample) {
      try {
        const res = await api.post('/ai/chat', { datasetId, message: content });
        const reply = res.data.data;
        setChatHistories((prev) => ({
          ...prev,
          [datasetId]: [...(prev[datasetId] || []), reply],
        }));
        return reply;
      } catch {
        // fallback below
      }
    }

    // Small delay for smooth UX feel
    await new Promise((r) => setTimeout(r, 420));
    const reply = {
      _id: `a-${Date.now()}`,
      role: 'assistant',
      content: generateLocalAiReply(target, content),
      provider: 'insightflow-engine',
      createdAt: new Date().toISOString(),
    };

    setChatHistories((prev) => ({
      ...prev,
      [datasetId]: [...(prev[datasetId] || []), reply],
    }));
    return reply;
  };

  const clearChat = async (datasetId) => {
    if (backendOnline && !user?.isDemo) {
      await api.delete(`/ai/history/${datasetId}`).catch(() => {});
    }
    setChatHistories((prev) => ({ ...prev, [datasetId]: [] }));
  };

  const resetSampleDatasets = () => {
    const fresh = generateInitialDatasets();
    setDatasets(fresh);
    setActiveDatasetId(fresh[0]._id);
  };

  return (
    <DataContext.Provider
      value={{
        datasets,
        activeDataset,
        activeDatasetId,
        setActiveDatasetId,
        uploadDataset,
        deleteDataset,
        chatHistories,
        sendMessage,
        clearChat,
        resetSampleDatasets,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);

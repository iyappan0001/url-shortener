// hooks/useUrls.js - Custom hook for URL management
import { useState, useCallback } from 'react';
import { urlAPI } from '../services/api';
import toast from 'react-hot-toast';

export const useUrls = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);

  const fetchUrls = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await urlAPI.getAllUrls(params);
      setUrls(res.data.urls);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch URLs');
    } finally {
      setLoading(false);
    }
  }, []);

  const createUrl = useCallback(async (data) => {
    const res = await urlAPI.createUrl(data);
    setUrls(prev => [res.data.url, ...prev]);
    toast.success('Short URL created!');
    return res.data.url;
  }, []);

  const deleteUrl = useCallback(async (id) => {
    await urlAPI.deleteUrl(id);
    setUrls(prev => prev.filter(url => url._id !== id));
    toast.success('URL deleted');
  }, []);

  const updateUrl = useCallback(async (id, data) => {
    const res = await urlAPI.updateUrl(id, data);
    setUrls(prev => prev.map(url => url._id === id ? res.data.url : url));
    toast.success('URL updated!');
    return res.data.url;
  }, []);

  return { urls, loading, pagination, fetchUrls, createUrl, deleteUrl, updateUrl };
};

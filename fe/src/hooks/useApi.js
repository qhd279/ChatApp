import { useState, useCallback, useMemo } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = useCallback(async (method, endpoint, body = null, isAuth = true) => {
    setLoading(true);
    setError(null);

    const headers = { 'Content-Type': 'application/json' };
    
    if (isAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : null
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Có lỗi xảy ra!');
      }

      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const api = useMemo(() => ({
    get: (endpoint) => request('GET', endpoint),
    post: (endpoint, body, isAuth = true) => request('POST', endpoint, body, isAuth),
    put: (endpoint, body, isAuth = true) => request('PUT', endpoint, body, isAuth),
    del: (endpoint, isAuth = true) => request('DELETE', endpoint, null, isAuth),
  }), [request]);

  return {
    loading,
    error,
    ...api,
    setError
  };
};

export default useApi;
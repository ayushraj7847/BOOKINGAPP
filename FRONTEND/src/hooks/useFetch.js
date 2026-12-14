import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { API_URL } from "../utils/api";

const useFetch = (URL) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(Boolean(URL));
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!URL) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const res = await axios.get(`${API_URL}${URL}`, {
        withCredentials: true,
      });
      setData(res.data);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [URL]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const reFetch = async () => {
    await fetchData();
  };

  return {
    data,
    loading,
    error,
    reFetch,
  };
};

export default useFetch;

import { useState, useEffect, useRef, useCallback } from 'react';
import { getJobStatus } from '../utils/api';

/**
 * useJobPolling
 * Polls GET /status/:jobId every `interval` ms until the job
 * reaches a terminal state (complete | failed).
 *
 * Returns { job, loading, error, refetch }
 */
export function useJobPolling(jobId, interval = 2000) {
  const [job, setJob]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const timerRef            = useRef(null);

  const fetchOnce = useCallback(async () => {
    try {
      const { data } = await getJobStatus(jobId);
      setJob(data);
      setError(null);

      // Stop polling on terminal states
      if (data.status === 'complete' || data.status === 'failed') {
        clearInterval(timerRef.current);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Cannot reach the backend. Is it running on port 8000?'
      );
      clearInterval(timerRef.current);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (!jobId) return;
    fetchOnce();
    timerRef.current = setInterval(fetchOnce, interval);
    return () => clearInterval(timerRef.current);
  }, [jobId, interval, fetchOnce]);

  return { job, loading, error, refetch: fetchOnce };
}

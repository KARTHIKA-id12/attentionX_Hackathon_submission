import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 0, // no timeout for large uploads
});

export const uploadVideo = (formData, onProgress) =>
  api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) =>
      onProgress && onProgress(Math.round((e.loaded / e.total) * 100)),
  });

export const getJobStatus = (jobId) => api.get(`/status/${jobId}`);

export const listJobs = () => api.get('/jobs');

export const getDownloadUrl = (jobId, clipIndex) =>
  `${API_BASE}/download/${jobId}/${clipIndex}`;

export default api;

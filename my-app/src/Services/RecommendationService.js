import { httpClient } from './httpClient';

/**
 * PHONG-16, PHONG-17: RecommendationService
 * Dịch vụ gọi API cho trang BundlePage và các tương tác lộ trình học tập
 */

export async function generateRecommendation(profile, { signal } = {}) {
  const { data } = await httpClient.post('/recommendations/generate', { profile }, { signal });
  return data;
}

export async function getBundle(bundleId, { signal } = {}) {
  const { data } = await httpClient.get(`/recommendations/bundle/${bundleId}`, { signal });
  return data;
}

export async function previewBundle(bundleId, bookIds, { signal } = {}) {
  const { data } = await httpClient.post(`/recommendations/bundle/${bundleId}/preview`, { bookIds }, { signal });
  return data;
}

export async function updateBundle(bundleId, bookIds, { signal } = {}) {
  const { data } = await httpClient.put(`/recommendations/bundle/${bundleId}`, { bookIds }, { signal });
  return data;
}

export async function resetBundle(bundleId, { signal } = {}) {
  const { data } = await httpClient.post(`/recommendations/bundle/${bundleId}/reset`, {}, { signal });
  return data;
}

export async function getAlternatives(bundleId, bookId, { signal } = {}) {
  const { data } = await httpClient.get(`/recommendations/bundle/${bundleId}/alternatives/${bookId}`, { signal });
  return data;
}

const RecommendationService = {
  generateRecommendation,
  getBundle,
  previewBundle,
  updateBundle,
  resetBundle,
  getAlternatives,
};

export default RecommendationService;

import httpClient from './httpClient';

export const getLearningTaxonomies = async (config = {}) =>
  (await httpClient.get('/learning/taxonomies', config)).data;

export const getLearningProfile = async (config = {}) =>
  (await httpClient.get('/learning/profile', config)).data.profile;

export const saveLearningProfile = async (profile, config = {}) =>
  (await httpClient.put('/learning/profile', profile, config)).data.profile;

// PHONG-14 & PHONG-15: API Đề xuất combo học tập
export const generateRecommendation = async (profile, config = {}) =>
  (await httpClient.post('/recommendations/generate', { profile }, config)).data;

export const getBundleDetails = async (bundleId, config = {}) =>
  (await httpClient.get(`/recommendations/bundle/${bundleId}`, config)).data;

export const previewBundleChange = async (bundleId, bookIds, config = {}) =>
  (await httpClient.post(`/recommendations/bundle/${bundleId}/preview`, { bookIds }, config)).data;

export const updateBundle = async (bundleId, bookIds, config = {}) =>
  (await httpClient.put(`/recommendations/bundle/${bundleId}`, { bookIds }, config)).data;

export const resetBundle = async (bundleId, config = {}) =>
  (await httpClient.post(`/recommendations/bundle/${bundleId}/reset`, {}, config)).data;

export const getAlternativesForBook = async (bundleId, bookId, config = {}) =>
  (await httpClient.get(`/recommendations/bundle/${bundleId}/alternatives/${bookId}`, config)).data;

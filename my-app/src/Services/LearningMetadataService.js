import httpClient from './httpClient';
export const getAdminTaxonomies = async (config = {}) => (await httpClient.get('/admin/learning/taxonomies', config)).data;
export const getLearningMetadata = async (bookId, config = {}) => (await httpClient.get(`/admin/books/${encodeURIComponent(bookId)}/learning-metadata`, config)).data.learning;
export const saveLearningMetadata = async (bookId, learning, config = {}) => (await httpClient.put(`/admin/books/${encodeURIComponent(bookId)}/learning-metadata`, learning, config)).data.learning;

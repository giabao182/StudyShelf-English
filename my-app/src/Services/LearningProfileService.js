import httpClient from './httpClient';
export const getLearningTaxonomies = async (config = {}) => (await httpClient.get('/learning/taxonomies', config)).data;
export const getLearningProfile = async (config = {}) => (await httpClient.get('/learning/profile', config)).data.profile;
export const saveLearningProfile = async (profile, config = {}) => (await httpClient.put('/learning/profile', profile, config)).data.profile;
// PHONG-14 owns this backend endpoint. No local/fake production response is supplied.
export const generateRecommendation = async (profile, config = {}) => (await httpClient.post('/recommendations', profile, config)).data;

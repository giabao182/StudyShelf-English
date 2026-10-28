import httpClient from './httpClient';

export async function fetchSessionProfile(token) {
  const { data } = await httpClient.get('/profile', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

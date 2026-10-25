import axios from 'axios';

// TODO(KHOI-02): replace this transport with the shared httpClient.
export async function fetchSessionProfile(token) {
  const { data } = await axios.get(`${process.env.REACT_APP_API_URL}/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

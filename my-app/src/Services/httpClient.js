import axios from 'axios/dist/browser/axios.cjs';

const baseURL = (
    process.env.REACT_APP_API_URL || 'http://localhost:3001/api'
).replace(/\/+$/, '');

export const httpClient = axios.create({
    baseURL,
    headers: {
        Accept: 'application/json',
    },
});

httpClient.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = window.localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

httpClient.interceptors.response.use(
    response => response,
    (error) => {
        const responseData = error.response?.data;
        const data = responseData && typeof responseData === 'object' && !Array.isArray(responseData)
            ? responseData
            : {};
        const message = typeof data.error === 'string'
            ? data.error
            : typeof data.message === 'string'
                ? data.message
                : error.message || 'Request failed';
        const apiError = {
            code: typeof data.code === 'string'
                ? data.code
                : error.response
                    ? 'REQUEST_FAILED'
                    : 'NETWORK_ERROR',
            error: message,
            details: data.details ?? null,
        };

        error.apiError = apiError;
        if (error.response) {
            error.response.data = {
                ...data,
                ...apiError,
                message: typeof data.message === 'string' ? data.message : message,
            };
        }
        return Promise.reject(error);
    }
);

export default httpClient;

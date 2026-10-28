import httpClient from './httpClient';

describe('httpClient', () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    it('uses the configured API base URL and attaches the current access token', async () => {
        window.localStorage.setItem('access_token', 'test-token');
        const adapter = jest.fn(config => Promise.resolve({
            data: { ok: true },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
        }));

        await httpClient.get('/profile', { adapter });

        expect(adapter.mock.calls[0][0].baseURL).toBe(
            (process.env.REACT_APP_API_URL || 'http://localhost:3001/api').replace(/\/+$/, '')
        );
        expect(adapter.mock.calls[0][0].headers.get('Authorization')).toBe('Bearer test-token');
    });

    it('normalizes API and legacy errors while preserving the response status', async () => {
        const adapter = jest.fn(config => Promise.reject({
            config,
            message: 'Request failed with status code 409',
            response: {
                data: {
                    code: 'PRICE_CHANGED',
                    error: 'Giá sách đã thay đổi.',
                    details: [{ bookId: 'BOK001' }],
                },
                status: 409,
                statusText: 'Conflict',
                headers: {},
                config,
            },
        }));

        await expect(httpClient.get('/checkout/quote', { adapter })).rejects.toMatchObject({
            response: {
                status: 409,
                data: {
                    code: 'PRICE_CHANGED',
                    error: 'Giá sách đã thay đổi.',
                    details: [{ bookId: 'BOK001' }],
                },
            },
            apiError: {
                code: 'PRICE_CHANGED',
                error: 'Giá sách đã thay đổi.',
            },
        });
    });

    it('converts a legacy message into the shared error shape', async () => {
        const adapter = jest.fn(config => Promise.reject({
            config,
            message: 'Request failed with status code 400',
            response: {
                data: { message: 'Dữ liệu không hợp lệ.' },
                status: 400,
                statusText: 'Bad Request',
                headers: {},
                config,
            },
        }));

        await expect(httpClient.get('/books', { adapter })).rejects.toMatchObject({
            response: {
                data: {
                    code: 'REQUEST_FAILED',
                    error: 'Dữ liệu không hợp lệ.',
                    message: 'Dữ liệu không hợp lệ.',
                    details: null,
                },
            },
        });
    });
});

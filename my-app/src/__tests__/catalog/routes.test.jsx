import { routes } from '../../Routes';
jest.mock('axios', () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() } }));
test('storefront registers every customer destination and keeps admin behind the existing guard', () => {
    const paths = routes.map(route => route.path);
    for (const path of ['/', '/products', '/product-details/:id', '/cart', '/orders', '/profile', '/recommendations', '/learning-profile', '/bundles/:id']) expect(paths).toContain(path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(routes.find(route => route.path === '/system/admin').isPrivate).toBe(true);
    expect(routes.find(route => route.path === '*').element).toBeDefined();
});

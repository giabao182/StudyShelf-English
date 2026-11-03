import httpClient from './httpClient';

/**
 * PHONG-19: AnalyticsService
 * Gửi và thống kê các sự kiện phễu đề xuất học tập.
 * Cơ chế requestId chống đếm lặp khi người dùng refresh hoặc double click.
 */

export async function recordEvent({ eventType, sessionId, bundleId, requestId, metadata }) {
    if (!eventType) return null;
    const reqId = requestId || `${eventType.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
        const { data } = await httpClient.post('/analytics/events', {
            eventType,
            sessionId: sessionId || null,
            bundleId: bundleId || null,
            requestId: reqId,
            metadata: metadata || null,
        });
        return data;
    } catch (error) {
        // Analytics failure should never break user interactions
        console.warn('Analytics event record failed silently:', error.response?.data || error.message);
        return null;
    }
}

export function recordSurveyCompleted({ sessionId, requestId, metadata } = {}) {
    return recordEvent({
        eventType: 'SURVEY_COMPLETED',
        sessionId,
        requestId,
        metadata,
    });
}

export function recordRecommendationGenerated({ sessionId, bundleId, requestId, metadata } = {}) {
    return recordEvent({
        eventType: 'RECOMMENDATION_GENERATED',
        sessionId,
        bundleId,
        requestId,
        metadata,
    });
}

export function recordBundleAccepted({ sessionId, bundleId, requestId, metadata } = {}) {
    return recordEvent({
        eventType: 'BUNDLE_ACCEPTED',
        sessionId,
        bundleId,
        requestId,
        metadata,
    });
}

export async function getFunnelMetrics() {
    const { data } = await httpClient.get('/analytics/funnel');
    return data;
}

const AnalyticsService = {
    recordEvent,
    recordSurveyCompleted,
    recordRecommendationGenerated,
    recordBundleAccepted,
    getFunnelMetrics,
};

export default AnalyticsService;


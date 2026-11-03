const bundleService = require('../services/bundleService');

/**
 * PHONG-14: recommendationController
 */

const endpoint = work => async (req, res) => {
  try {
    res.json(await work(req));
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        code: error.code || 'ERROR',
        error: error.message,
        details: error.details || error.violations || []
      });
    }
    console.error('Recommendation request failed:', error.code || error.message);
    res.status(500).json({ code: 'INTERNAL_ERROR', error: 'Chưa xử lý được đề xuất combo sách.' });
  }
};

exports.generate = endpoint(req => bundleService.generateBundle(req.user.id, req.body?.profile));
exports.getBundle = endpoint(req => bundleService.getBundle(req.user.id, req.params.bundleId));
exports.preview = endpoint(req => bundleService.previewBundleChange(req.user.id, req.params.bundleId, req.body.bookIds));
exports.updateBundle = endpoint(req => bundleService.updateBundle(req.user.id, req.params.bundleId, req.body.bookIds));
exports.resetBundle = endpoint(req => bundleService.resetBundle(req.user.id, req.params.bundleId));
exports.getAlternatives = endpoint(req => bundleService.getAlternativesForBook(req.user.id, req.params.bundleId, req.params.bookId));


const model = require('../models/learningMetadataModel');

function handleError(error, res) {
    if (error.status) return res.status(error.status).json({
        code: error.code, error: error.message, details: error.details || []
    });
    if (['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(error.code)) {
        return res.status(409).json({ code: 'METADATA_WRITE_CONFLICT', error: 'Metadata đang được cập nhật. Vui lòng thử lại.', details: [] });
    }
    console.error('Learning metadata request failed:', error.code || error.message);
    return res.status(500).json({ code: 'INTERNAL_ERROR', error: 'Không xử lý được metadata học tập.', details: [] });
}

exports.getPublicTaxonomies = async (req, res) => {
    try { res.json(await model.getTaxonomies()); } catch (error) { handleError(error, res); }
};
exports.getAdminTaxonomies = async (req, res) => {
    try { res.json(await model.getTaxonomies({ includeInactive: true })); } catch (error) { handleError(error, res); }
};
exports.getBookMetadata = async (req, res) => {
    try { res.json(await model.getBookMetadata(req.params.bookId)); } catch (error) { handleError(error, res); }
};
exports.putBookMetadata = async (req, res) => {
    try { res.json(await model.saveBookMetadata(req.params.bookId, req.body)); } catch (error) { handleError(error, res); }
};

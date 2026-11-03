const fs = require('node:fs');
const path = require('node:path');
const db = require('../config/db');
const { createCatalogService } = require('../models/bookModel');

function optionalHelper(relativePath, exportName) {
    const filename = path.join(__dirname, relativePath);
    if (!fs.existsSync(filename)) return null;
    const module = require(filename);
    if (typeof module[exportName] !== 'function') {
        throw new Error(`Missing integration export: ${exportName}`);
    }
    return module[exportName].bind(module);
}

const catalog = createCatalogService({
    db,
    metadataReader: optionalHelper('../models/learningMetadataModel.js', 'getMetadataForBooks'),
    taxonomyReader: optionalHelper('../models/learningMetadataModel.js', 'getTaxonomies'),
    adjustStock: optionalHelper('../services/stockService.js', 'adjustStock'),
});

function endpoint(action, status = 200) {
    return async (req, res) => {
        try {
            return res.status(status).json(await action(req));
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ code: 'DUPLICATE_ISBN', error: 'ISBN đã tồn tại.' });
            }
            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({
                    code: 'INVALID_REFERENCE',
                    error: 'Tác giả, danh mục, nhà xuất bản hoặc bộ sách không tồn tại.',
                });
            }
            if (['ER_BAD_FIELD_ERROR', 'ER_NO_SUCH_TABLE'].includes(error.code)) {
                return res.status(503).json({
                    code: 'CATALOG_MIGRATION_REQUIRED',
                    error: 'Danh mục đang được cập nhật. Vui lòng thử lại sau.',
                });
            }
            if (error.status) {
                return res.status(error.status).json({ code: error.code, error: error.message });
            }
            console.error('Catalog request failed:', error.code || error.message);
            return res.status(500).json({
                code: 'CATALOG_ERROR',
                error: 'Không xử lý được yêu cầu. Vui lòng thử lại.',
            });
        }
    };
}

exports.getAllBooks = endpoint(req => catalog.list(req.query));
exports.getOneBook = endpoint(req => catalog.get(req.params.id));
exports.getAdminBooks = endpoint(req => catalog.list(req.query, { admin: true }));
exports.getAdminBook = endpoint(req => catalog.get(req.params.id, { admin: true }));
exports.getAdminOptions = endpoint(() => catalog.options());
exports.getCapabilities = endpoint(() => catalog.capabilities());
exports.createBook = endpoint(req => catalog.create(req.body), 201);
exports.updateBook = endpoint(req => catalog.update(req.params.id, req.body));
exports.deleteBook = endpoint(req => catalog.archive(req.params.id));
exports.adjustStock = endpoint(req => catalog.stock(req.params.id, req.body));

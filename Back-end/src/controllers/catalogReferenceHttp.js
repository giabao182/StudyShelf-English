function referenceEndpoint(work, status = 200) {
    return async (req, res) => {
        try { return res.status(status).json(await work(req)); }
        catch (error) {
            if (error.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ code: 'REFERENCE_IN_USE', error: 'Mục này đang được sử dụng. Hãy giữ lại để bảo toàn dữ liệu liên quan.' });
            if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ code: 'DUPLICATE_REFERENCE', error: 'Thông tin đã tồn tại.' });
            if (error.status) return res.status(error.status).json({ code: error.code, error: error.message });
            console.error('Catalog reference failed:', error.code || error.message);
            return res.status(500).json({ code: 'CATALOG_ERROR', error: 'Chưa xử lý được yêu cầu.' });
        }
    };
}
module.exports = { referenceEndpoint };

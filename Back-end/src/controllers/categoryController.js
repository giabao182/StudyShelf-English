const db = require('../config/db');
const { createReferenceService } = require('../services/catalogReferenceService');
const { referenceEndpoint } = require('./catalogReferenceHttp');
const categories = createReferenceService(db, 'categories');
exports.getAllCategories = referenceEndpoint(async () => {
    const [rows] = await db.query('SELECT C.*, S.ParentCategoryID FROM Category C LEFT JOIN CategoryHasSub S ON C.Category_ID = S.SubCategoryID ORDER BY C.Category_ID');
    const nodes = new Map(rows.map(row => [row.Category_ID, { ...row, children: [] }]));
    const roots = [];
    for (const node of nodes.values()) {
        const parent = nodes.get(node.ParentCategoryID);
        let current = parent; const seen = new Set([node.Category_ID]); let cyclic = false;
        while (current) { if (seen.has(current.Category_ID)) { cyclic = true; break; } seen.add(current.Category_ID); current = nodes.get(current.ParentCategoryID); }
        if (!parent || cyclic) roots.push(node); else parent.children.push(node);
    }
    return roots;
});
exports.getOneCategory = referenceEndpoint(req => categories.get(req.params.id));
exports.createCategory = referenceEndpoint(req => categories.save(req.body), 201);
exports.updateCategory = referenceEndpoint(req => categories.save(req.body, req.params.id));
exports.deleteCategory = referenceEndpoint(req => categories.remove(req.params.id));

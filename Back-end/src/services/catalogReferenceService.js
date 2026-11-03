const { catalogError } = require('./catalogService');
const DESCRIPTORS = {
    authors: { table: 'Author', id: 'Author_ID', fields: { first_name: 'First_name', last_name: 'Last_name', pen_name: 'Pen_name', yob: 'YOB' } },
    categories: { table: 'Category', id: 'Category_ID', fields: { name: 'Name', description: 'Description', level: 'Level' } },
};
function referenceValues(kind, input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw catalogError('INVALID_INPUT', 'Thông tin không hợp lệ.');
    const allowed = DESCRIPTORS[kind];
    if (!allowed) throw catalogError('INVALID_INPUT', 'Loại danh mục không hợp lệ.');
    const output = {};
    for (const key of Object.keys(allowed.fields)) {
        if (input[key] !== undefined) output[key] = input[key];
    }
    for (const key of kind === 'authors' ? ['first_name', 'last_name'] : ['name']) {
        if (typeof output[key] !== 'string' || !output[key].trim() || output[key].trim().length > 50) throw catalogError('INVALID_INPUT', 'Tên là bắt buộc và tối đa 50 ký tự.');
        output[key] = output[key].trim();
    }
    if (kind === 'authors') {
        if (output.pen_name !== undefined && (typeof output.pen_name !== 'string' || output.pen_name.length > 50)) throw catalogError('INVALID_INPUT', 'Bút danh không hợp lệ.');
        if (output.yob === '' || output.yob === null) output.yob = null;
        else if (output.yob !== undefined && (!Number.isInteger(Number(output.yob)) || Number(output.yob) < 1000 || Number(output.yob) > new Date().getFullYear())) throw catalogError('INVALID_INPUT', 'Năm sinh không hợp lệ.');
        else if (output.yob !== undefined) output.yob = Number(output.yob);
    } else {
        if (!Number.isInteger(Number(output.level)) || Number(output.level) < 1 || Number(output.level) > 4) throw catalogError('INVALID_INPUT', 'Cấp danh mục phải từ 1 đến 4.');
        output.level = Number(output.level);
        if (output.description !== undefined && (typeof output.description !== 'string' || output.description.length > 2000)) throw catalogError('INVALID_INPUT', 'Mô tả không hợp lệ.');
    }
    return output;
}
function createReferenceService(db, kind) {
    const descriptor = DESCRIPTORS[kind];
    if (!descriptor) throw new Error('Unknown catalog reference');
    const { table, id, fields } = descriptor;
    return {
        list: async () => (await db.query(`SELECT * FROM ${table} ORDER BY ${id}`))[0],
        get: async key => {
            const [[row]] = await db.query(`SELECT * FROM ${table} WHERE ${id} = ?`, [key]);
            if (!row) throw catalogError('NOT_FOUND', 'Không tìm thấy thông tin.', 404);
            return row;
        },
        save: async (input, key) => {
            const values = referenceValues(kind, input);
            const keys = Object.keys(values);
            if (key) {
                const [[row]] = await db.query(`SELECT ${id} FROM ${table} WHERE ${id} = ?`, [key]);
                if (!row) throw catalogError('NOT_FOUND', 'Không tìm thấy thông tin.', 404);
                await db.query(`UPDATE ${table} SET ${keys.map(k => `${fields[k]} = ?`).join(', ')} WHERE ${id} = ?`, [...keys.map(k => values[k]), key]);
            } else await db.query(`INSERT INTO ${table} (${keys.map(k => fields[k]).join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`, keys.map(k => values[k]));
            return { message: 'Đã lưu thông tin.' };
        },
        remove: async key => {
            const [result] = await db.query(`DELETE FROM ${table} WHERE ${id} = ?`, [key]);
            if (!result.affectedRows) throw catalogError('NOT_FOUND', 'Không tìm thấy thông tin.', 404);
            return { message: 'Đã xóa mục không còn được sử dụng.' };
        },
    };
}
module.exports = { createReferenceService, referenceValues };

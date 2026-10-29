const db = require('../config/db');

const bookIdPattern = /^BOK[0-9]{3}$/;
const languages = [
    { code: 'EN', label: 'Tiếng Anh' },
    { code: 'EN_VI', label: 'Song ngữ Anh–Việt' }
];
const fields = new Set(['levelMin', 'levelMax', 'goals', 'skills', 'topics', 'stage',
    'role', 'estimatedMinutes', 'language', 'prerequisiteBookIds', 'isRecommendable']);

function validationError(details) {
    return Object.assign(new Error('Metadata học tập không hợp lệ.'), {
        status: 400, code: 'VALIDATION_ERROR', details
    });
}

function assertBookId(id, field = 'bookId') {
    if (typeof id !== 'string' || !bookIdPattern.test(id)) {
        throw validationError([{ field, message: 'ID sách phải có dạng BOK001.' }]);
    }
}

function validateMetadataInput(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        throw validationError([{ field: 'body', message: 'Cần một object metadata.' }]);
    }
    const details = [];
    const add = (field, message) => details.push({ field, message });
    for (const key of Object.keys(input)) {
        if (!fields.has(key)) add(key, 'Field không thuộc metadata học tập.');
    }
    for (const key of ['levelMin', 'levelMax', 'stage', 'role', 'language']) {
        if (typeof input[key] !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(input[key])) {
            add(key, 'Cần mã taxonomy hợp lệ.');
        }
    }
    if (!Number.isInteger(input.estimatedMinutes) || input.estimatedMinutes < 1
        || input.estimatedMinutes > 4294967295) {
        add('estimatedMinutes', 'Cần số nguyên phút từ 1 đến 4294967295.');
    }
    if (input.isRecommendable !== undefined && typeof input.isRecommendable !== 'boolean') {
        add('isRecommendable', 'Cần giá trị boolean.');
    }
    const result = { ...input, isRecommendable: input.isRecommendable ?? true };
    for (const key of ['goals', 'skills', 'topics', 'prerequisiteBookIds']) {
        const values = input[key] === undefined && ['topics', 'prerequisiteBookIds'].includes(key)
            ? [] : input[key];
        if (!Array.isArray(values)) {
            add(key, 'Cần một mảng mã không trùng.');
            continue;
        }
        if (['goals', 'skills'].includes(key) && values.length === 0) add(key, 'Cần ít nhất một mã.');
        if (values.some(value => typeof value !== 'string'
            || !(key === 'prerequisiteBookIds' ? bookIdPattern : /^[A-Z][A-Z0-9_]*$/).test(value))) {
            add(key, 'Mảng chứa mã sai kiểu hoặc định dạng.');
        }
        if (new Set(values).size !== values.length) add(key, 'Mảng không được chứa mã trùng.');
        result[key] = [...values].sort();
    }
    if (details.length) throw validationError(details);
    return result;
}

async function withReadConnection(connection, work) {
    if (connection) return work(connection);
    const owned = await db.getConnection();
    try {
        await owned.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
        await owned.query('START TRANSACTION READ ONLY');
        const result = await work(owned);
        await owned.commit();
        return result;
    } catch (error) {
        await owned.rollback();
        throw error;
    } finally {
        owned.release();
    }
}

async function getMetadataForBooks(bookIds, { connection } = {}) {
    if (!Array.isArray(bookIds)) throw validationError([{ field: 'bookIds', message: 'Cần mảng ID sách.' }]);
    bookIds.forEach(id => assertBookId(id, 'bookIds'));
    const ids = [...new Set(bookIds)].sort();
    if (!ids.length) return new Map();
    return withReadConnection(connection, async conn => {
        const placeholders = ids.map(() => '?').join(',');
        const [rows] = await conn.query(`SELECT * FROM Book_Learning_Metadata
            WHERE Book_ID IN (${placeholders}) ORDER BY Book_ID`, ids);
        const result = new Map(rows.map(row => [row.Book_ID, {
            levelMin: row.Level_min, levelMax: row.Level_max, goals: [], skills: [], topics: [],
            stage: row.Stage_code, role: row.Role_code, estimatedMinutes: Number(row.Estimated_minutes),
            language: row.Language_code, prerequisiteBookIds: [], isRecommendable: Number(row.Is_recommendable) === 1
        }]));
        const relations = [
            ['Book_Learning_Goal', 'Goal_code', 'goals'],
            ['Book_Learning_Skill', 'Skill_code', 'skills'],
            ['Book_Learning_Topic', 'Topic_code', 'topics'],
            ['Book_Prerequisite', 'Prerequisite_book_ID', 'prerequisiteBookIds']
        ];
        for (const [table, column, key] of relations) {
            // Table/column names are constants above; request values use placeholders.
            const [items] = await conn.query(`SELECT Book_ID, ${column} FROM ${table}
                WHERE Book_ID IN (${placeholders}) ORDER BY Book_ID, ${column}`, ids);
            for (const item of items) result.get(item.Book_ID)?.[key].push(item[column]);
        }
        for (const metadata of result.values()) {
            for (const key of ['goals', 'skills', 'topics', 'prerequisiteBookIds']) metadata[key].sort();
        }
        return result;
    });
}

async function getTaxonomies({ includeInactive = false, connection } = {}) {
    return withReadConnection(connection, async conn => {
        const [levels] = await conn.query('SELECT * FROM Learning_Level ORDER BY Rank_order, Level_code');
        const [goals] = await conn.query('SELECT * FROM Learning_Goal ORDER BY Goal_code');
        const [skills] = await conn.query('SELECT * FROM Learning_Skill ORDER BY Sort_order, Skill_code');
        const [topics] = await conn.query('SELECT * FROM Learning_Topic ORDER BY Topic_code');
        const [stages] = await conn.query('SELECT * FROM Learning_Stage ORDER BY Rank_order, Stage_code');
        const [roles] = await conn.query('SELECT * FROM Learning_Role ORDER BY Rank_order, Role_code');
        let available = new Set();
        if (!includeInactive) {
            const [ready] = await conn.query(`SELECT DISTINCT bg.Goal_code
                FROM Book_Learning_Goal bg
                JOIN Book_Learning_Metadata m ON m.Book_ID = bg.Book_ID
                JOIN Book b ON b.Book_ID = m.Book_ID
                JOIN Learning_Level low_level ON low_level.Level_code = m.Level_min
                JOIN Learning_Level high_level ON high_level.Level_code = m.Level_max
                WHERE m.Is_recommendable = 1 AND m.Estimated_minutes > 0
                  AND m.Language_code IN ('EN','EN_VI')
                  AND low_level.Rank_order <= high_level.Rank_order
                  AND (m.Stage_code <> 'EXAM_PRACTICE' OR EXISTS (
                    SELECT 1 FROM Book_Learning_Goal exam_goal
                    WHERE exam_goal.Book_ID=m.Book_ID AND exam_goal.Goal_code='IELTS'))
                  AND EXISTS (SELECT 1 FROM Book_Learning_Skill bs WHERE bs.Book_ID=m.Book_ID)
                  AND EXISTS (
                    SELECT 1 FROM Learning_Path p
                    JOIN Learning_Path_Step s ON s.Path_ID=p.Path_ID
                    JOIN Learning_Path_Step_Skill ss ON ss.Step_ID=s.Step_ID
                    WHERE p.Goal_code=bg.Goal_code AND p.Is_active=1)`);
            available = new Set(ready.map(row => row.Goal_code));
        }
        const rank = (rows, code) => rows.map(row => ({ code: row[code], label: row.Label_vi, rank: Number(row.Rank_order) }));
        return {
            levels: rank(levels, 'Level_code'),
            goals: goals.filter(row => includeInactive || (['GENERAL', 'IELTS'].includes(row.Goal_code)
                && Number(row.Is_active) === 1 && available.has(row.Goal_code)))
                .map(row => ({ code: row.Goal_code, label: row.Label_vi, isActive: Number(row.Is_active) === 1 })),
            skills: skills.map(row => ({ code: row.Skill_code, label: row.Label_vi, rank: Number(row.Sort_order) })),
            topics: topics.map(row => ({ code: row.Topic_code, label: row.Label_vi, skill: row.Skill_code })),
            stages: rank(stages, 'Stage_code'), roles: rank(roles, 'Role_code'),
            languages: languages.map(item => ({ ...item }))
        };
    });
}

async function getBookMetadata(bookId) {
    assertBookId(bookId);
    return withReadConnection(undefined, async connection => {
        const [books] = await connection.query('SELECT Book_ID FROM Book WHERE Book_ID=?', [bookId]);
        if (!books.length) throw Object.assign(new Error('Không tìm thấy sách.'), { status: 404, code: 'BOOK_NOT_FOUND' });
        const metadata = await getMetadataForBooks([bookId], { connection });
        return { bookId, learning: metadata.get(bookId) ?? null };
    });
}

function validateTaxonomies(data, taxonomy) {
    const details = [];
    for (const [field, group] of [['levelMin', 'levels'], ['levelMax', 'levels'], ['stage', 'stages'], ['role', 'roles'], ['language', 'languages']]) {
        if (!taxonomy[group].some(item => item.code === data[field])) details.push({ field, message: 'Mã không tồn tại.' });
    }
    for (const [field, group] of [['goals', 'goals'], ['skills', 'skills'], ['topics', 'topics']]) {
        const unknown = data[field].filter(code => !taxonomy[group].some(item => item.code === code));
        if (unknown.length) details.push({ field, message: 'Mã không tồn tại.', values: unknown });
    }
    const low = taxonomy.levels.find(item => item.code === data.levelMin);
    const high = taxonomy.levels.find(item => item.code === data.levelMax);
    if (low && high && low.rank > high.rank) details.push({ field: 'levelMax', message: 'levelMax không được thấp hơn levelMin.' });
    if (data.stage === 'EXAM_PRACTICE' && !data.goals.includes('IELTS')) {
        details.push({ field: 'stage', message: 'EXAM_PRACTICE yêu cầu goal IELTS.' });
    }
    if (taxonomy.topics.some(topic => data.topics.includes(topic.code) && !data.skills.includes(topic.skill))) {
        details.push({ field: 'topics', message: 'Skill của mỗi topic phải có trong skills của sách.' });
    }
    if (details.length) throw validationError(details);
}

function assertAcyclic(bookId, prerequisites, rows) {
    // Only outgoing edges of the target are replaced. Existing unrelated cycles are left for audit.
    const graph = new Map();
    for (const row of rows) {
        if (row.Book_ID === bookId) continue;
        if (!graph.has(row.Book_ID)) graph.set(row.Book_ID, []);
        graph.get(row.Book_ID).push(row.Prerequisite_book_ID);
    }
    graph.set(bookId, prerequisites);
    const stack = [[bookId, false]], colors = new Map();
    while (stack.length) {
        const [next, exiting] = stack.pop();
        if (exiting) { colors.set(next, 2); continue; }
        if (colors.get(next) === 1) throw validationError([{ field: 'prerequisiteBookIds', code: 'PREREQUISITE_CYCLE', message: 'Quan hệ tiên quyết có chu trình.' }]);
        if (colors.get(next) === 2) continue;
        colors.set(next, 1);
        stack.push([next, true]);
        for (const prerequisite of graph.get(next) || []) stack.push([prerequisite, false]);
    }
}

async function saveBookMetadata(bookId, input) {
    assertBookId(bookId);
    const data = validateMetadataInput(input);
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        // Every metadata writer must take this lock before any graph/snapshot read.
        // Serializes competing A->B / B->A edits even when Book_Prerequisite is empty.
        const [lock] = await connection.query("SELECT Stage_code FROM Learning_Stage WHERE Stage_code='FOUNDATION' FOR UPDATE");
        if (!lock.length) throw new Error('Missing FOUNDATION taxonomy; apply migration 030 first.');
        const ids = [...new Set([bookId, ...data.prerequisiteBookIds])].sort();
        const [books] = await connection.query(`SELECT Book_ID FROM Book
            WHERE Book_ID IN (${ids.map(() => '?').join(',')}) ORDER BY Book_ID FOR UPDATE`, ids);
        const known = new Set(books.map(row => row.Book_ID));
        if (!known.has(bookId)) throw Object.assign(new Error('Không tìm thấy sách.'), { status: 404, code: 'BOOK_NOT_FOUND' });
        const missing = data.prerequisiteBookIds.filter(id => !known.has(id));
        if (missing.length) throw validationError([{ field: 'prerequisiteBookIds', code: 'MISSING_PREREQUISITE', message: 'Sách tiên quyết không tồn tại.', values: missing }]);
        if (data.prerequisiteBookIds.includes(bookId)) throw validationError([{ field: 'prerequisiteBookIds', code: 'PREREQUISITE_CYCLE', message: 'Sách không được là tiên quyết của chính nó.' }]);
        const taxonomy = await getTaxonomies({ includeInactive: true, connection });
        validateTaxonomies(data, taxonomy);
        const [edges] = await connection.query('SELECT Book_ID, Prerequisite_book_ID FROM Book_Prerequisite');
        assertAcyclic(bookId, data.prerequisiteBookIds, edges);
        await connection.query(`INSERT INTO Book_Learning_Metadata
            (Book_ID,Level_min,Level_max,Stage_code,Role_code,Estimated_minutes,Language_code,Is_recommendable)
            VALUES (?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE
            Level_min=VALUES(Level_min),Level_max=VALUES(Level_max),Stage_code=VALUES(Stage_code),
            Role_code=VALUES(Role_code),Estimated_minutes=VALUES(Estimated_minutes),
            Language_code=VALUES(Language_code),Is_recommendable=VALUES(Is_recommendable)`,
        [bookId, data.levelMin, data.levelMax, data.stage, data.role, data.estimatedMinutes, data.language, data.isRecommendable ? 1 : 0]);
        for (const [table, column, field] of [
            ['Book_Learning_Goal', 'Goal_code', 'goals'], ['Book_Learning_Skill', 'Skill_code', 'skills'],
            ['Book_Learning_Topic', 'Topic_code', 'topics'], ['Book_Prerequisite', 'Prerequisite_book_ID', 'prerequisiteBookIds']
        ]) {
            await connection.query(`DELETE FROM ${table} WHERE Book_ID=?`, [bookId]);
            if (data[field].length) await connection.query(`INSERT INTO ${table} (Book_ID,${column})
                VALUES ${data[field].map(() => '(?,?)').join(',')}`, data[field].flatMap(code => [bookId, code]));
        }
        const metadata = await getMetadataForBooks([bookId], { connection });
        await connection.commit();
        return { bookId, learning: metadata.get(bookId) };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = { getMetadataForBooks, getTaxonomies, getBookMetadata, saveBookMetadata, assertBookId, validateMetadataInput };

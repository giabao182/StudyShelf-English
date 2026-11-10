// A shared, locking DB fixture. Independent service instances share committed rows.
function createResetDatabase() {
    const db = { row: null, password: 'original-hash', writes: 0, failUpdate: false };
    let tail = Promise.resolve();
    db.getConnection = async () => {
        let unlock, backup;
        const release = () => { if (unlock) { unlock(); unlock = null; } };
        return {
            beginTransaction: async () => {},
            commit: async () => { backup = null; release(); },
            rollback: async () => { if (backup) Object.assign(db, backup); backup = null; release(); },
            release,
            query: async (sql, values = []) => {
                if (sql.includes('SELECT User_ID FROM User') && sql.includes('FOR UPDATE')) {
                    const previous = tail;
                    tail = new Promise(resolve => { unlock = resolve; });
                    await previous;
                    backup = { row: db.row ? { ...db.row } : null, password: db.password, writes: db.writes };
                    return [[{ User_ID: 'USR001' }]];
                }
                if (sql.includes('SELECT User_ID FROM User WHERE TRIM')) return [[{ User_ID: 'USR001' }]];
                if (sql.includes('SELECT * FROM Password_Reset_Challenge')) return [db.row ? [{ ...db.row }] : []];
                if (sql.includes('INSERT INTO Password_Reset_Challenge')) {
                    const [User_ID, Challenge_ID, Otp_hash, Expires_at, Sent_at] = values;
                    db.row = { User_ID, Challenge_ID, Otp_hash, Expires_at, Sent_at, Attempts: 0, Used_at: null };
                    return [{ affectedRows: 1 }];
                }
                if (sql.includes('SET Attempts =')) { db.row.Attempts = values[0]; return [{ affectedRows: 1 }]; }
                if (sql.includes('UPDATE User SET Encrypted_password')) {
                    if (db.failUpdate) throw new Error('Simulated DB failure');
                    db.password = values[0]; db.writes++;
                    return [{ affectedRows: 1 }];
                }
                if (sql.includes('SET Used_at =')) {
                    if (!values[2] || values[2] === db.row.Challenge_ID) db.row.Used_at = values[0];
                    return [{ affectedRows: 1 }];
                }
                throw new Error(`Unexpected reset fixture SQL: ${sql}`);
            },
        };
    };
    return db;
}
module.exports = { createResetDatabase };

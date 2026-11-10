// Explicit additive application seed; the overwrite fixture script is a separate tool.
const path = require('node:path');
function getCatalogConfig(env, argv) {
    if (!argv.includes('--confirm-add-catalog')) throw new Error('Pass --confirm-add-catalog to add the reviewed 32-edition catalog. Existing ISBNs and edits are preserved.');
    if (!/^[a-zA-Z0-9_]+$/.test(env.DB_NAME || '')) throw new Error('Set DB_NAME explicitly before seeding.');
    if (!env.DB_HOST || !env.DB_USER || env.DB_PASSWORD === undefined) throw new Error('Configure DB_HOST, DB_USER and DB_PASSWORD first.');
    const port = Number(env.DB_PORT || 3306);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid DB_PORT.');
    return { host: env.DB_HOST, port, user: env.DB_USER, password: env.DB_PASSWORD, database: env.DB_NAME };
}
async function main() {
    require('dotenv').config({ path: path.join(__dirname, '../.env') });
    const config = getCatalogConfig(process.env, process.argv);
    const connection = await require('mysql2/promise').createConnection(config);
    try {
        console.log(await require('./seed-learning.cjs').seedLearning(connection));
    } finally { await connection.end(); }
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { getCatalogConfig };

require('dotenv').config({ path: 'd:/StudyShelf-English/Back-end/.env' });
const db = require('../src/config/db');

async function main() {
    const [c] = await db.query('SELECT COUNT(*) as count FROM `Order`');
    console.log('ORDER COUNT:', c[0]);
    const [d] = await db.query('SELECT COUNT(*) as count FROM Order_Detail');
    console.log('DETAIL COUNT:', d[0]);
    const [statusCount] = await db.query('SELECT Status, COUNT(*) as count FROM `Order` GROUP BY Status');
    console.log('STATUS COUNT:', statusCount);

    const [bundles] = await db.query('SELECT COUNT(*) as count FROM Bundle');
    console.log('BUNDLE COUNT:', bundles[0]);

    process.exit();
}

main().catch(e => { console.error(e); process.exit(1); });

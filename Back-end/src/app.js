const express = require('express');
const cors = require('cors');
const fs = require('node:fs/promises');
const db = require('./config/db');
const { getChecksum, getMigrationFiles } = require('../scripts/migrate');

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const checkoutRoutes = require('./routes/checkoutRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const shippingRoutes = require('./routes/shippingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const couponRoutes = require('./routes/couponRoutes');
const historyRoutes = require('./routes/historyRoutes');
const authorRoutes = require('./routes/authorRoutes');
const learningMetadataRoutes = require('./routes/learningMetadataRoutes');
const learningProfileRoutes = require('./routes/learningProfileRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

function getAllowedOrigins(value = process.env.FRONTEND_ORIGINS) {
    const configured = typeof value === 'string' ? value.trim() : '';
    return configured
        ? configured.split(',').map(origin => origin.trim()).filter(Boolean)
        : ['http://localhost:3000'];
}

function createApp({ database = db, allowedOrigins = getAllowedOrigins() } = {}) {
    const app = express();
    const originSet = new Set(allowedOrigins);

    app.use(cors({
        origin(origin, callback) {
            callback(null, !origin || originSet.has(origin));
        },
    }));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.get('/health/live', (req, res) => {
        return res.status(200).json({ status: 'live' });
    });

    app.get('/health/ready', async (req, res) => {
        try {
            await database.query('SELECT 1 AS database_ok');
        } catch (error) {
            return res.status(503).json({
                status: 'not_ready',
                code: 'DATABASE_UNAVAILABLE',
                checks: { database: 'failed', schema: 'unknown' },
            });
        }

        try {
            const [appliedRows] = await database.query(
                'SELECT migration_name, checksum FROM schema_migrations'
            );
            const applied = new Map(appliedRows.map(row => [row.migration_name, row.checksum]));
            const requiredMigrations = await getMigrationFiles();
            const missing = [];
            const changed = [];

            for (const migration of requiredMigrations) {
                const checksum = applied.get(migration.name);
                if (checksum === undefined) missing.push(migration.name);
                else if (checksum !== getChecksum(await fs.readFile(migration.path, 'utf8'))) {
                    changed.push(migration.name);
                }
            }

            if (missing.length || changed.length) {
                return res.status(503).json({
                    status: 'not_ready',
                    code: 'SCHEMA_NOT_CURRENT',
                    checks: { database: 'ok', schema: 'failed' },
                    missingMigrations: missing,
                    changedMigrations: changed,
                });
            }
        } catch (error) {
            return res.status(503).json({
                status: 'not_ready',
                code: 'SCHEMA_CHECK_FAILED',
                checks: { database: 'ok', schema: 'failed' },
            });
        }

        return res.status(200).json({
            status: 'ready',
            checks: { database: 'ok', schema: 'ok' },
        });
    });

    app.use('/api', authRoutes);
    app.use('/api', bookRoutes);
    app.use('/api', categoryRoutes);
    app.use('/api', cartRoutes);
    app.use('/api', checkoutRoutes);
    app.use('/api', orderRoutes);
    app.use('/api', userRoutes);
    app.use('/api', reviewRoutes);
    app.use('/api', wishlistRoutes);
    app.use('/api', shippingRoutes);
    app.use('/api', paymentRoutes);
    app.use('/api', couponRoutes);
    app.use('/api', historyRoutes);
    app.use('/api', authorRoutes);
    app.use('/api', learningMetadataRoutes);
    app.use('/api', learningProfileRoutes);
    app.use('/api', recommendationRoutes);
    app.use('/api', analyticsRoutes);

    app.get('/', (req, res) => res.status(200).send('StudyShelf English API'));
    return app;
}

module.exports = { createApp, getAllowedOrigins };

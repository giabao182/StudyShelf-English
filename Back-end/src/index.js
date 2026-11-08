const dotenv = require("dotenv");
const { createApp } = require('./app');

dotenv.config();

if (require.main === module) {
    let configurationValid = true;
    try {
        require('./services/tokenService').getJwtSecret();
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
        configurationValid = false;
    }

    if (configurationValid) {
        const app = createApp();
        const port = Number(process.env.PORT || 3001);
        const server = app.listen(port, '0.0.0.0', () => {
            console.log(`Server running on port ${port}`);
        });
        const database = require('./config/db');
        let shuttingDown = false;

        for (const signal of ['SIGINT', 'SIGTERM']) {
            process.on(signal, () => {
                if (shuttingDown) return;
                shuttingDown = true;
                server.close(async () => {
                    try {
                        await database.end();
                    } catch (error) {
                        console.error('Error closing database pool:', error.message);
                        process.exitCode = 1;
                    }
                });
            });
        }
    }
}

module.exports = { createApp };

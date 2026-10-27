const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");

const migrationDirectory = path.join(__dirname, "..", "migrations");
const migrationLockName = "studyshelf_schema_migrations";

function getMigrationVersion(filename) {
    const match = /^(\d{3,})_[a-z0-9][a-z0-9_-]*\.sql$/i.exec(filename);
    if (!match) {
        throw new Error(`Invalid migration filename: ${filename}`);
    }
    return Number(match[1]);
}

async function getMigrationFiles(directory = migrationDirectory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const files = entries
        .filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith(".sql"))
        .map(entry => ({
            name: entry.name,
            version: getMigrationVersion(entry.name),
            path: path.join(directory, entry.name)
        }))
        .sort((a, b) => a.version - b.version || a.name.localeCompare(b.name));

    for (let index = 1; index < files.length; index += 1) {
        if (files[index - 1].version === files[index].version) {
            throw new Error(`Duplicate migration version: ${files[index].version}`);
        }
    }

    return files;
}

function getChecksum(contents) {
    return crypto.createHash("sha256").update(contents).digest("hex");
}

async function runMigrations(connection, options = {}) {
    const directory = options.directory || migrationDirectory;
    const files = await getMigrationFiles(directory);

    await connection.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            migration_name VARCHAR(255) NOT NULL PRIMARY KEY,
            checksum CHAR(64) NOT NULL,
            applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
    `);

    const [lockRows] = await connection.query(
        "SELECT GET_LOCK(?, 10) AS acquired",
        [migrationLockName]
    );
    if (Number(lockRows[0]?.acquired) !== 1) {
        throw new Error("Could not acquire the migration lock within 10 seconds");
    }

    try {
        const [appliedRows] = await connection.query(
            "SELECT migration_name, checksum FROM schema_migrations"
        );
        const applied = new Map(appliedRows.map(row => [row.migration_name, row.checksum]));
        const newlyApplied = [];

        for (const file of files) {
            const contents = await fs.readFile(file.path, "utf8");
            const checksum = getChecksum(contents);
            const previousChecksum = applied.get(file.name);

            if (previousChecksum !== undefined) {
                if (previousChecksum !== checksum) {
                    throw new Error(`Applied migration was changed: ${file.name}`);
                }
                continue;
            }

            await connection.query(contents);
            await connection.query(
                "INSERT INTO schema_migrations (migration_name, checksum) VALUES (?, ?)",
                [file.name, checksum]
            );
            newlyApplied.push(file.name);
        }

        return newlyApplied;
    } finally {
        await connection.query("SELECT RELEASE_LOCK(?)", [migrationLockName]);
    }
}

async function main() {
    const mysql = require("mysql2/promise");
    const dotenv = require("dotenv");
    dotenv.config({ path: path.join(__dirname, "..", ".env") });

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "BookHubVN",
        multipleStatements: true
    });

    try {
        const applied = await runMigrations(connection);
        if (applied.length === 0) {
            console.log("Database schema is up to date.");
        } else {
            console.log(`Applied migrations: ${applied.join(", ")}`);
        }
    } finally {
        await connection.end();
    }
}

if (require.main === module) {
    main().catch(error => {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    });
}

module.exports = {
    getChecksum,
    getMigrationFiles,
    getMigrationVersion,
    runMigrations
};

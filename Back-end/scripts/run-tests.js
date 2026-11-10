const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const backendDirectory = path.join(__dirname, '..');
const testDirectories = [
    path.join(backendDirectory, 'test'),
    path.join(backendDirectory, 'tests', 'auth'),
    path.join(backendDirectory, 'tests', 'commerce'),
    path.join(backendDirectory, 'tests', 'recommendation'),
];
const testFiles = [
    ...testDirectories.flatMap(findTestFiles),
    path.join(backendDirectory, 'tests', 'recommendation-contract.test.cjs'),
].sort();

function findTestFiles(directory) {
    return fs.readdirSync(directory, { withFileTypes: true })
        .flatMap(entry => {
            const entryPath = path.join(directory, entry.name);
            if (entry.isDirectory()) return findTestFiles(entryPath);
            return entry.isFile() && /\.test\.(?:cjs|js)$/.test(entry.name)
                ? [entryPath]
                : [];
        });
}

const result = spawnSync(process.execPath, ['--test', ...testFiles], {
    cwd: backendDirectory,
    stdio: 'inherit',
});

if (result.error) {
    console.error('Could not start backend test runner:', result.error.message);
    process.exitCode = 1;
} else {
    process.exitCode = result.status ?? 1;
}

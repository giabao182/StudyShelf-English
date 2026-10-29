// CRA 5 can emit a deep-imported Axios .cjs file as a URL instead of executable JS.
// Unit tests use Jest's resolver, so inspect webpack's output as well.
const fs = require('node:fs');
const path = require('node:path');

const buildDirectory = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.resolve(__dirname, '../build');

try {
    const manifest = JSON.parse(fs.readFileSync(path.join(buildDirectory, 'asset-manifest.json'), 'utf8'));
    if (!manifest.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files)) {
        throw new Error('asset-manifest.json has no valid files map');
    }
    const badAssets = Object.entries(manifest.files).filter(([name, url]) =>
        [name, url].some(value => /(?:^|\/)axios(?:\.[\w-]+)?\.cjs(?:[?#]|$)/i.test(String(value))));
    if (badAssets.length) {
        throw new Error(`Axios was emitted as a file URL: ${badAssets.map(([name]) => name).join(', ')}. Import axios from 'axios'; keep CJS resolution in Jest only.`);
    }
    console.log('Browser bundle check passed: Axios is not emitted as a CJS file URL.');
} catch (error) {
    console.error(`Browser bundle check failed: ${error.message}`);
    process.exitCode = 1;
}

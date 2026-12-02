'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const testsRoot = path.join(root, 'tests');

function collectTestFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(collectTestFiles(full));
    } else if (entry.isFile() && /test\.js$/i.test(entry.name)) {
      files.push(full);
    }
  }

  return files.sort();
}

const testFiles = collectTestFiles(testsRoot);

if (!testFiles.length) {
  console.error('Nenhum arquivo *test.js encontrado em tests/');
  process.exit(1);
}

const nodeunitBin = path.join(
  root,
  'node_modules',
  'nodeunit',
  'bin',
  'nodeunit'
);

const result = spawnSync(process.execPath, [nodeunitBin].concat(testFiles), {
  cwd: root,
  stdio: 'inherit',
});

process.exit(result.status == null ? 1 : result.status);

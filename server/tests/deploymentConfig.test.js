const { spawnSync } = require('node:child_process');
const path = require('node:path');
const crypto = require('node:crypto');
const { test } = require('node:test');
const assert = require('node:assert/strict');

const serverDirectory = path.resolve(__dirname, '..');
const productionEnvironment = {
  ...process.env,
  NODE_ENV: 'production',
  JWT_SECRET: crypto.randomBytes(32).toString('hex'),
  MONGODB_URI: 'mongodb://127.0.0.1:27017/messmate-test',
  CLIENT_URL: 'https://messmate.example',
  CORS_ALLOWED_ORIGINS: 'https://preview.example,https://custom.example',
};

test('production CORS only includes configured frontend origins', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "const config = require('./config/env'); process.stdout.write(JSON.stringify(config.clientUrls));"],
    {
      cwd: serverDirectory,
      env: productionEnvironment,
      encoding: 'utf8',
    }
  );

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [
    'https://messmate.example',
    'https://preview.example',
    'https://custom.example',
  ]);
});

test('development CORS continues to include localhost origins', () => {
  const result = spawnSync(
    process.execPath,
    ['-e', "const config = require('./config/env'); process.stdout.write(JSON.stringify(config.clientUrls));"],
    {
      cwd: serverDirectory,
      env: { ...productionEnvironment, NODE_ENV: 'development' },
      encoding: 'utf8',
    }
  );

  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), [
    'https://messmate.example',
    'https://preview.example',
    'https://custom.example',
    'http://localhost:5173',
    'http://localhost:5174',
  ]);
});

test('demo seed refuses to run in production', () => {
  const result = spawnSync(process.execPath, ['scripts/seed.js'], {
    cwd: serverDirectory,
    env: productionEnvironment,
    encoding: 'utf8',
  });

  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /Refusing to seed demo data in production/);
});

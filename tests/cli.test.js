process.env.MOCK_BLOCKCHAIR = '1';
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const projectRoot = path.join(__dirname, '..');

test('cli list runs', () => {
  const res = spawnSync('node', ['src/cli.js', 'list'], { cwd: projectRoot });
  expect(res.status).toBe(0);
});

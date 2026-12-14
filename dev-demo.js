const { spawn } = require('child_process');
const path = require('path');

const serverDir = path.resolve(__dirname, 'server');
const clientDir = path.resolve(__dirname, 'client');

function startProcess(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

const serverProc = startProcess('SERVER', 'npm.cmd', ['run', 'dev:demo'], serverDir);
const clientProc = startProcess('CLIENT', 'npm.cmd', ['run', 'dev'], clientDir);

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

#!/usr/bin/env node
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const net = require('net');

const repoRoot = path.resolve(__dirname, '..');
const backendDir = path.join(repoRoot, 'backend');
const frontendDir = path.join(repoRoot, 'frontend');

function readRepoEnv(){
  const envFile = path.join(repoRoot, '.env');
  if (!fs.existsSync(envFile)) return {};
  try {
    const src = fs.readFileSync(envFile, 'utf8');
    const lines = src.split(/\r?\n/);
    const out = {};
    for (let l of lines){
      l = l.trim();
      if (!l || l.startsWith('#')) continue;
      const m = l.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!m) continue;
      let v = m[2];
      // strip surrounding quotes
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))){
        v = v.slice(1,-1);
      }
      out[m[1]] = v;
    }
    return out;
  } catch (err){
    return {};
  }
}

function spawnService(name, cmd, args, cwd, envOverrides = {}){
  const env = Object.assign({}, process.env, envOverrides);
  console.log(`Starting ${name}: ${cmd} ${args.join(' ')} (cwd=${cwd})`);
  const proc = spawn(cmd, args, { cwd, shell: true, env });
  proc.stdout.on('data', d=> process.stdout.write(`[${name}] ${d}`));
  proc.stderr.on('data', d=> process.stderr.write(`[${name} ERROR] ${d}`));
  proc.on('exit', (code, sig) => console.log(`${name} exited with ${code || sig}`));
  return proc;
}

let backendProc = null;
let frontendProc = null;
let backendPort = null;

async function startBackend(){
  if (backendProc) {
    console.log('Killing existing backend process...');
    try { backendProc.kill('SIGTERM'); } catch(e){}
  }
  // pick a free port starting at the PORT value from repo .env (fallback to 4000)
  const repoEnv = readRepoEnv();
  const startPort = parseInt(process.env.BACKEND_PORT || repoEnv.BACKEND_PORT || '4000', 10) || 4000;
  const port = await findFreePort(startPort, startPort + 100);
  backendPort = port;
  console.log(`Selected backend port ${port}`);
  // prefer npm run dev inside backend (nodemon or equivalent)
  backendProc = spawnService('backend', 'npm', ['run','dev'], backendDir, { PORT: String(port) });
}

function startFrontend(){
  if (frontendProc) {
    console.log('Killing existing frontend process...');
    try { frontendProc.kill('SIGTERM'); } catch(e){}
  }
  // pass BACKEND_PORT so Next's rewrites can target the running backend
  const env = {};
  if (backendPort) env.BACKEND_PORT = String(backendPort);
  frontendProc = spawnService('frontend', 'npm', ['run','dev'], frontendDir, env);
}

// simple debounce map per service
const timers = {};
function scheduleRestart(service){
  if (timers[service]) clearTimeout(timers[service]);
  // use a slightly longer debounce to avoid rapid restart loops
  timers[service] = setTimeout(()=>{
    timers[service] = null;
    if (service === 'backend') startBackend();
    if (service === 'frontend') startFrontend();
  }, 800);
}

function watchDir(dir, serviceName){
  if (!fs.existsSync(dir)) return;
  try {
    fs.watch(dir, { recursive: true }, (ev, filename) => {
      // on some platforms filename may be null
      if (!filename) return;
      const rel = filename.toString();
      const abs = path.join(dir, rel);
      // ignore artifacts and build output to avoid restart loops
      const ignorePatterns = [
        path.sep + 'node_modules' + path.sep,
        path.sep + '.git' + path.sep,
        path.sep + '.next' + path.sep,
        '.log'
      ];
      for (const p of ignorePatterns) {
        if (abs.includes(p)) {
          //console.log(`Ignored change in ${serviceName}: ${abs}`);
          return;
        }
      }
      // also ignore temporary editors (swap files)
      if (rel.endsWith('~') || rel.startsWith('.') || rel.endsWith('.swp')) return;
      console.log(`Change detected in ${serviceName}: ${abs} (${ev})`);
      scheduleRestart(serviceName);
    });
    console.log(`Watching ${serviceName} at ${dir}`);
  } catch (err) {
    console.warn(`Failed to watch ${dir}:`, err.message || err);
  }
}

function findFreePort(start = 4000, end = 4100){
  return new Promise((resolve, reject) => {
    let port = start;
    (function tryPort(){
      if (port > end) return reject(new Error('no free port'));
      const server = net.createServer();
      server.once('error', (err) => {
        server.close && server.close();
        port++;
        tryPort();
      });
      server.once('listening', () => {
        server.close(() => resolve(port));
      });
      // listen on 0.0.0.0 so we detect ports reserved on IPv4/IPv6 bindings
      server.listen(port, '0.0.0.0');
    })();
  });
}

process.on('SIGINT', ()=>{
  console.log('Stopping dev-runner...');
  try { if (backendProc) backendProc.kill('SIGTERM'); } catch(e){}
  try { if (frontendProc) frontendProc.kill('SIGTERM'); } catch(e){}
  process.exit(0);
});

// start services initially
// start backend first so we can provide its port to the frontend rewrite
startBackend().then(() => {
  // small delay to allow backend to boot and nodemon to settle when needed
  setTimeout(() => startFrontend(), 300);
}).catch(err => {
  console.error('Failed to start backend:', err && err.message);
  // still try to start frontend without BACKEND_PORT
  startFrontend();
});

watchDir(backendDir, 'backend');
watchDir(frontendDir, 'frontend');

console.log('dev-runner started. Press Ctrl+C to stop.');

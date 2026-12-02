// Compiles go/main.go to public/dbgo.wasm and copies Go's wasm_exec.js runtime.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'public', 'dbgo.wasm');

execFileSync('go', ['build', '-trimpath', '-ldflags=-s -w', '-o', out, '.'], {
  cwd: join(root, 'go'),
  stdio: 'inherit',
  env: { ...process.env, GOOS: 'js', GOARCH: 'wasm' }
});

const goroot = execFileSync('go', ['env', 'GOROOT']).toString().trim();
// Go >= 1.24 moved wasm_exec.js to lib/wasm; older versions use misc/wasm.
const runtime = [join(goroot, 'lib', 'wasm', 'wasm_exec.js'), join(goroot, 'misc', 'wasm', 'wasm_exec.js')].find(existsSync);
if (!runtime) throw new Error('wasm_exec.js not found in GOROOT');
copyFileSync(runtime, join(root, 'public', 'wasm_exec.js'));

console.log(`built public/dbgo.wasm (${(statSync(out).size / 1024).toFixed(0)} KB) + wasm_exec.js`);

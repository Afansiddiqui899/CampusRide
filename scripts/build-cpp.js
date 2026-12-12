import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'cpp', 'campusride_calculator.cpp');
const binDir = path.join(root, 'cpp', 'bin');
const binFile = path.join(binDir, process.platform === 'win32' ? 'calculator.exe' : 'calculator');

console.log('[build:cpp] Building the CampusRide C++ calculation engine...');

if (!fs.existsSync(source)) {
  console.warn('[build:cpp] Warning: cpp/campusride_calculator.cpp not found. Using the JavaScript fallback engine.');
  process.exit(0);
}

fs.mkdirSync(binDir, { recursive: true });
try {
  fs.rmSync(binFile, { force: true });
} catch {
  // A stale binary is harmless; compilation will overwrite it anyway.
}

const compilers = ['g++', 'clang++'];
let builtWith = null;

for (const compiler of compilers) {
  try {
    execFileSync(compiler, ['--version'], { stdio: 'ignore', windowsHide: true });
  } catch {
    continue;
  }
  try {
    execFileSync(compiler, ['-O2', '-std=c++17', source, '-o', binFile], {
      stdio: 'inherit',
      windowsHide: true,
    });
    builtWith = compiler;
    break;
  } catch (error) {
    console.warn(`[build:cpp] Compilation with ${compiler} failed. Trying the next compiler...`);
  }
}

if (builtWith) {
  console.log(`[build:cpp] Success: compiled with ${builtWith} -> ${path.relative(root, binFile)}`);
} else {
  console.warn('');
  console.warn('[build:cpp] Warning: no C++ compiler (g++ or clang++) was found, so the C++ engine was not built.');
  console.warn('[build:cpp] The app still works: calculations will use the JavaScript fallback engine,');
  console.warn('[build:cpp] and the UI will clearly say so. To enable the C++ engine, install MinGW-w64');
  console.warn('[build:cpp] or MSYS2 (see README.md) and run: npm run build:cpp');
  console.warn('');
}

// Never fail the dev startup or CI because a compiler is missing.
process.exit(0);

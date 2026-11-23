#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { readFile, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { prepareWorkspace } from './prepare-ff-studio.mjs';

const HELP = `Start the isolated Family Frequencies creative workspace.

Usage: npm run studio:ff -- --engine <current Studio checkout> [--port 8753]

The engine must support STUDIO_WORKSPACE. FF assets and saved work stay in
this repository's .local/ff-studio directory. The live Hag Studio is untouched.
FF_STUDIO_ENGINE can supply the engine path; PYTHON can select Python 3.
`;

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log(HELP);
    return;
  }
  let engine = process.env.FF_STUDIO_ENGINE;
  let port = 8753;
  for (let i = 0; i < args.length; i++) {
    const option = args[i];
    if (!['--engine', '--port'].includes(option) || !args[i + 1]) {
      throw new Error(`Unknown or incomplete option: ${option}. Use --help.`);
    }
    const value = args[++i];
    if (option === '--engine') engine = value;
    else {
      if (!/^\d+$/.test(value)) throw new Error('Port must be an integer between 1024 and 65535.');
      port = Number(value);
    }
  }
  if (!engine) throw new Error('Supply --engine with the current Studio checkout. Use --help.');
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('Port must be an integer between 1024 and 65535.');
  }
  const codeRoot = resolve(engine);
  const server = join(codeRoot, 'server.py');
  if (!(await stat(server)).isFile() || !(await readFile(server, 'utf8')).includes('STUDIO_WORKSPACE')) {
    throw new Error('That Studio engine does not support isolated workspaces. Use the FF workspace branch.');
  }
  const workspace = await prepareWorkspace();
  console.log(`FF Studio workspace: ${workspace}\nOnce started, open http://127.0.0.1:${port}/`);
  const child = spawn(process.env.PYTHON || 'python3', ['-u', server, '--no-browser'], {
    cwd: codeRoot,
    env: { ...process.env, STUDIO_WORKSPACE: workspace, HAG_STUDIO_PORT: String(port) },
    stdio: 'inherit',
  });
  const interrupt = () => child.kill('SIGINT');
  const terminate = () => child.kill('SIGTERM');
  process.once('SIGINT', interrupt);
  process.once('SIGTERM', terminate);
  child.once('error', (error) => {
    console.error(`Could not start Python: ${error.message}`);
    process.exitCode = 1;
  });
  child.once('exit', (code, signal) => {
    process.removeListener('SIGINT', interrupt);
    process.removeListener('SIGTERM', terminate);
    process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
  });
}

main().catch((error) => {
  console.error(`FF Studio: ${error.message}`);
  process.exitCode = 1;
});

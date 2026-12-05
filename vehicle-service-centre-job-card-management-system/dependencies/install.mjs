import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

if (!existsSync(path.join(projectRoot, '.env'))) {
  copyFileSync(path.join(projectRoot, '.env.example'), path.join(projectRoot, '.env'));
  console.log('Created .env from .env.example; configure your database credentials before starting the API.');
}

function run(command, args, description) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (result.error) {
    console.error(`Missing or unusable dependency (${description}): ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`Dependency check failed: ${description}`);
    process.exit(result.status ?? 1);
  }
}

run('node', ['--version'], 'Node.js');
run('npm', ['--version'], 'npm');
run('java', ['-version'], 'Java 21');
run('mvn', ['-version'], 'Maven');
run('mysql', ['--version'], 'MySQL client');
run('npm', ['ci', '--prefix', 'frontend'], 'frontend dependencies');
console.log('DEPENDENCIES_OK');

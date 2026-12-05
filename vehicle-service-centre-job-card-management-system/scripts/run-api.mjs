import { spawn } from 'node:child_process';
import { loadProjectEnv, projectRoot } from './project-env.mjs';

loadProjectEnv();

const mavenArgs = process.argv.slice(2);
const allowedArguments = new Set(['spring-boot:run', '-DskipTests', 'package']);
if (!mavenArgs.length || mavenArgs.some((arg) => !allowedArguments.has(arg))) {
  console.error('Unsupported Maven arguments.');
  process.exit(1);
}

const args = ['-f', 'backend/pom.xml', ...mavenArgs];
const command = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : 'mvn';
const commandArgs = process.platform === 'win32'
  ? ['/d', '/s', '/c', `mvn ${args.join(' ')}`]
  : args;
const maven = spawn(command, commandArgs, {
  cwd: projectRoot,
  env: process.env,
  stdio: 'inherit',
});

maven.once('error', (error) => {
  console.error(`Could not start Maven: ${error.message}`);
  process.exitCode = 1;
});

maven.once('close', (code) => {
  process.exitCode = code ?? 1;
});

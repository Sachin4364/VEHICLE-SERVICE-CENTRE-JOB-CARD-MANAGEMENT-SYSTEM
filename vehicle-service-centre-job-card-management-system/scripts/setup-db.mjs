import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadProjectEnv, projectRoot } from './project-env.mjs';

loadProjectEnv();

const database = process.env.VSC_DB_NAME;
const mysqlEnv = {
  ...process.env,
  MYSQL_PWD: process.env.VSC_DB_PASSWORD ?? '',
};

function runSqlFile(filename) {
  return new Promise((resolve, reject) => {
    const mysql = spawn(
      'mysql',
      [
        '-h', process.env.VSC_DB_HOST,
        '-P', process.env.VSC_DB_PORT,
        '-u', process.env.VSC_DB_USERNAME,
        database,
      ],
      { cwd: projectRoot, env: mysqlEnv, stdio: ['pipe', 'inherit', 'inherit'] },
    );

    mysql.once('error', reject);
    mysql.once('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`mysql exited with code ${code} while applying ${filename}.`));
    });

    mysql.stdin.end(readFileSync(path.join(projectRoot, filename)));
  });
}

try {
  await runSqlFile('database/schema.sql');
  await runSqlFile('database/sample_data.sql');
  console.log('DATABASE_SETUP_OK');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import { parseEnv } from 'node:util';
import { readFileSync } from 'node:fs';

const { MYSQL_URL } = parseEnv(readFileSync('.catalogue-data/mysql.env', 'utf8'));
if (!MYSQL_URL || new URL(MYSQL_URL).hostname !== '127.0.0.1') {
  throw new Error('Configure local XAMPP MySQL in .catalogue-data/mysql.env');
}
Object.assign(process.env, {
  MYSQL_URL,
  ADMIN_HOST: '127.0.0.1',
  ADMIN_ORIGIN: 'http://127.0.0.1:8080',
  BIND_HOST: '127.0.0.1',
  PORT: '8080',
});
try {
  await import('../server/index.mjs');
  console.log('Admin panel at http://127.0.0.1:8080');
} catch (error) {
  if (error.code !== 'ECONNREFUSED') throw error;
  console.error('Start MySQL in XAMPP, then run npm run admin:xampp again.');
  process.exit(1);
}

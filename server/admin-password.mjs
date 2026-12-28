import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derive(password, salt, 64, options);
  return `scrypt:${salt}:${hash.toString('hex')}`;
}

export async function checkPassword(password, encoded) {
  const parts = /^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(encoded || '');
  const actual = await derive(password, parts?.[1] || '00000000000000000000000000000000', 64, options);
  return !!parts && timingSafeEqual(actual, Buffer.from(parts[2], 'hex'));
}

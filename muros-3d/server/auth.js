import crypto from 'node:crypto';
import { kvGet, kvSet, kvDel } from './redis.js';

const USER_PREFIX = 'muros:user:';
const SESSION_PREFIX = 'muros:sess:';
const SESSION_TTL = 60 * 60 * 24 * 7;

export function normUser(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

export function validUser(user) {
  return /^[a-z0-9_]{3,20}$/.test(user);
}

export function validPass(pass) {
  return typeof pass === 'string' && pass.length >= 6 && pass.length <= 64;
}

export function makePassword(pass) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pass), salt, 64).toString('hex');
  return { salt, hash };
}

export function checkPassword(pass, record) {
  if (!record || !record.salt || !record.hash) return false;
  const hash = crypto.scryptSync(String(pass), record.salt, 64);
  const saved = Buffer.from(record.hash, 'hex');
  return hash.length === saved.length && crypto.timingSafeEqual(hash, saved);
}

export async function findUser(user) {
  const raw = await kvGet(USER_PREFIX + user);
  if (!raw) return null;
  try {
    const rec = JSON.parse(raw);
    return rec && typeof rec === 'object' ? rec : null;
  } catch (e) {
    return null;
  }
}

export async function saveUser(user, record) {
  await kvSet(USER_PREFIX + user, JSON.stringify(record));
}

export async function createSession(user) {
  const token = crypto.randomBytes(32).toString('hex');
  await kvSet(SESSION_PREFIX + token, user, SESSION_TTL);
  return token;
}

export async function sessionUser(token) {
  if (!token || typeof token !== 'string') return null;
  const user = await kvGet(SESSION_PREFIX + token);
  return user && validUser(user) ? user : null;
}

export async function destroySession(token) {
  if (token) await kvDel(SESSION_PREFIX + token);
}

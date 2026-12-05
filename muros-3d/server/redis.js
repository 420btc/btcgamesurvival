// Cliente mínimo para Upstash Redis por REST.
// Las credenciales viven solo en variables de entorno de Vercel.
const BASE = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

export function redisReady() {
  return !!(BASE && TOKEN);
}

export async function kv(...cmd) {
  if (!redisReady()) throw new Error('KV_NOT_CONFIGURED');
  const res = await fetch(BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cmd)
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* respuesta no JSON */ }
  if (!res.ok || (data && data.error)) {
    throw new Error((data && data.error) || ('REDIS_' + res.status));
  }
  return data ? data.result : null;
}

export function kvGet(key) {
  return kv('GET', key);
}

export function kvSet(key, value, ttl) {
  return ttl ? kv('SET', key, value, 'EX', ttl) : kv('SET', key, value);
}

export function kvDel(key) {
  return kv('DEL', key);
}

export function kvHGetAll(key) {
  return kv('HGETALL', key);
}

export function kvHSet(key, field, value) {
  return kv('HSET', key, field, value);
}

export function kvHDel(key, field) {
  return kv('HDEL', key, field);
}

export async function kvPipe(cmds) {
  if (!redisReady()) throw new Error('KV_NOT_CONFIGURED');
  if (!Array.isArray(cmds) || !cmds.length) return [];
  const res = await fetch(BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cmds)
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* respuesta no JSON */ }
  if (!res.ok) throw new Error('REDIS_' + res.status);
  const list = Array.isArray(data) ? data : [data];
  for (const item of list) {
    if (item && item.error) throw new Error(item.error);
  }
  return list.map((item) => (item ? item.result : null));
}

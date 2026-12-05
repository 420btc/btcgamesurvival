import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { kvGet, kvHGetAll, kvPipe } from '../server/redis.js';
import { sessionUser } from '../server/auth.js';

const META_PREFIX = 'muros:saves:';
const SAVE_PREFIX = 'muros:save:';
const MAX_SAVES = 10;
const MAX_BYTES = 1500000;

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

function bodyOf(req) {
  let body = req.body;
  if (Buffer.isBuffer(body)) body = body.toString('utf8');
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch (e) { body = {}; }
  }
  return body && typeof body === 'object' ? body : {};
}

function tokenOf(req) {
  const header = String(req.headers.authorization || '');
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

function metaKey(user) { return META_PREFIX + user; }
function dataKey(user, id) { return SAVE_PREFIX + user + ':' + id; }
function backupKey(user, id) { return SAVE_PREFIX + user + ':' + id + ':prev'; }
function validId(id) { return /^[a-z0-9]{6,24}$/.test(String(id || '')); }

function pairsToObject(raw) {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out = {};
    for (let i = 0; i + 1 < raw.length; i += 2) out[raw[i]] = raw[i + 1];
    return out;
  }
  return typeof raw === 'object' ? raw : {};
}

function int(value, min, max) {
  const n = Math.max(min, Math.min(max, Math.round(+value || 0)));
  return Number.isFinite(n) ? n : min;
}

function cleanName(value) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

function hashOf(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function packSave(raw) {
  return {
    packed: zlib.gzipSync(Buffer.from(raw, 'utf8')).toString('base64'),
    hash: hashOf(raw),
    size: raw.length
  };
}

function unpackSave(raw, verifyHash) {
  if (!raw) return null;
  let json = null;
  const trimmed = String(raw).trimStart();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    json = raw;
  } else {
    json = zlib.gunzipSync(Buffer.from(raw, 'base64')).toString('utf8');
  }
  if (verifyHash && hashOf(json) !== verifyHash) throw new Error('CHECKSUM');
  return json;
}

function decodeSave(raw, verifyHash) {
  const json = unpackSave(raw, verifyHash);
  return { json, save: JSON.parse(json) };
}

async function readSave(user, id, meta) {
  const main = await kvGet(dataKey(user, id));
  if (main) {
    try {
      return Object.assign(decodeSave(main, meta && meta.hash), { recovered: 0 });
    } catch (e) { /* prueba la copia */ }
  }
  const backup = await kvGet(backupKey(user, id));
  if (backup) {
    try {
      return Object.assign(decodeSave(backup, meta && meta.prevHash), { recovered: 1 });
    } catch (e) { /* copia también dañada */ }
  }
  return null;
}

export default async function handler(req, res) {
  try {
    const user = await sessionUser(tokenOf(req));
    if (!user) return send(res, 401, { error: 'Sesión caducada. Entra de nuevo.' });

    const action = String(req.query.action || 'list');
    const metas = pairsToObject(await kvHGetAll(metaKey(user)));

    if (req.method === 'GET' && action === 'list') {
      const saves = Object.keys(metas).map((id) => {
        try {
          const meta = JSON.parse(metas[id]);
          return meta && typeof meta === 'object' ? Object.assign({ id }, meta) : null;
        } catch (e) { return null; }
      }).filter(Boolean).sort((a, b) => (+b.ts || 0) - (+a.ts || 0));
      return send(res, 200, { user, saves, limit: MAX_SAVES });
    }

    if (req.method === 'GET' && action === 'load') {
      const id = String(req.query.id || '');
      if (!validId(id) || !metas[id]) return send(res, 404, { error: 'Esa partida ya no existe.' });
      let meta = null;
      try { meta = JSON.parse(metas[id]); } catch (e) { meta = null; }
      const found = await readSave(user, id, meta || {});
      if (!found) return send(res, 500, { error: 'El guardado está dañado y no hay copia válida.' });
      return send(res, 200, { id, meta, save: found.save, recovered: found.recovered });
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido.' });
    const body = bodyOf(req);

    if (action === 'save') {
      const save = body.save;
      if (!save || typeof save !== 'object' || !save.d || typeof save.d !== 'object') {
        return send(res, 400, { error: 'El guardado no tiene un formato válido.' });
      }
      const name = cleanName(body.name || save.name || 'Partida') || 'Partida';
      const raw = JSON.stringify(save);
      if (raw.length > MAX_BYTES) return send(res, 413, { error: 'La partida es demasiado grande para guardarla.' });

      let id = validId(body.id) && metas[body.id] ? String(body.id) : '';
      if (!id) {
        const wanted = name.toLowerCase();
        for (const key of Object.keys(metas)) {
          try {
            const old = JSON.parse(metas[key]);
            if (old && String(old.name || '').toLowerCase() === wanted) { id = key; break; }
          } catch (e) { /* ignora metadatos dañados */ }
        }
      }
      if (!id) {
        if (Object.keys(metas).length >= MAX_SAVES) {
          return send(res, 409, { error: 'Límite de ' + MAX_SAVES + ' partidas. Borra una para guardar otra.' });
        }
        id = Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
      }

      let oldMeta = null;
      if (metas[id]) {
        try { oldMeta = JSON.parse(metas[id]); } catch (e) { oldMeta = null; }
      }
      const oldRaw = oldMeta ? await kvGet(dataKey(user, id)) : null;
      const packed = packSave(raw);
      const ts = Date.now();
      const meta = {
        name,
        ts,
        created: (oldMeta && oldMeta.created) || ts,
        version: int(save.v, 1, 99),
        game: String(save.game || 'muros-3d').slice(0, 24),
        schema: String(save.schema || '').slice(0, 24),
        world: int(save.meta && save.meta.world, 0, 4),
        worldName: String((save.meta && save.meta.worldName) || '').slice(0, 24),
        lv: int(save.meta && save.meta.lv, 0, 2),
        map: int(save.meta && save.meta.map, 0, 2),
        time: Math.max(0, +((save.meta && save.meta.time) || 0)),
        candles: int(save.meta && save.meta.candles, 0, 9999),
        kills: int(save.meta && save.meta.kills, 0, 9999999),
        wood: int(save.meta && save.meta.wood, 0, 9999999),
        food: int(save.meta && save.meta.food, 0, 9999999),
        house: save.meta && save.meta.house ? 1 : 0,
        dog: save.meta && save.meta.dog ? 1 : 0,
        boat: save.meta && save.meta.boat ? 1 : 0,
        inf: save.meta && save.meta.inf ? 1 : 0,
        boss: save.meta && save.meta.boss ? 1 : 0,
        horde: int(save.meta && save.meta.horde, 0, 3),
        campfires: int(save.meta && save.meta.campfires, 0, 99),
        defenses: int(save.meta && save.meta.defenses, 0, 99),
        size: packed.size,
        hash: packed.hash,
        enc: 'gz',
        prevHash: (oldMeta && oldMeta.hash) || ''
      };

      const cmds = [];
      if (oldRaw) cmds.push(['SET', backupKey(user, id), oldRaw]);
      cmds.push(['SET', dataKey(user, id), packed.packed]);
      cmds.push(['HSET', metaKey(user), id, JSON.stringify(meta)]);
      await kvPipe(cmds);
      return send(res, 200, { id, meta });
    }

    if (action === 'delete') {
      const id = String(body.id || '');
      if (!validId(id) || !metas[id]) return send(res, 404, { error: 'Esa partida ya no existe.' });
      await kvPipe([
        ['HDEL', metaKey(user), id],
        ['DEL', dataKey(user, id)],
        ['DEL', backupKey(user, id)]
      ]);
      return send(res, 200, { ok: 1 });
    }

    return send(res, 404, { error: 'Acción desconocida.' });
  } catch (e) {
    if (String(e && e.message) === 'KV_NOT_CONFIGURED') {
      return send(res, 503, { error: 'La nube no está configurada en el servidor.' });
    }
    console.error('saves', e);
    return send(res, 500, { error: 'No se pudo completar la operación. Inténtalo de nuevo.' });
  }
}

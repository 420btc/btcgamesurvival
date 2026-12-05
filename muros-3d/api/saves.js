import crypto from 'node:crypto';
import { kvGet, kvSet, kvDel, kvHGetAll, kvHSet, kvHDel } from '../server/redis.js';
import { sessionUser } from '../server/auth.js';

const META_PREFIX = 'muros:saves:';
const SAVE_PREFIX = 'muros:save:';
const MAX_SAVES = 6;
const MAX_BYTES = 300000;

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
      const raw = await kvGet(dataKey(user, id));
      if (!raw) return send(res, 404, { error: 'No se encontró el contenido de la partida.' });
      let save = null;
      try { save = JSON.parse(raw); } catch (e) { save = null; }
      if (!save) return send(res, 500, { error: 'La partida guardada está dañada.' });
      let meta = null;
      try { meta = JSON.parse(metas[id]); } catch (e) { meta = null; }
      return send(res, 200, { id, meta, save });
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido.' });
    const body = bodyOf(req);

    if (action === 'save') {
      const save = body.save;
      if (!save || typeof save !== 'object' || !save.d || typeof save.d !== 'object') {
        return send(res, 400, { error: 'El guardado no tiene un formato válido.' });
      }
      const name = String(body.name || save.name || 'Partida')
        .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Partida';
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

      const meta = {
        name,
        ts: Date.now(),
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
        boat: save.meta && save.meta.boat ? 1 : 0
      };

      await kvSet(dataKey(user, id), raw);
      await kvHSet(metaKey(user), id, JSON.stringify(meta));
      return send(res, 200, { id, meta });
    }

    if (action === 'delete') {
      const id = String(body.id || '');
      if (!validId(id) || !metas[id]) return send(res, 404, { error: 'Esa partida ya no existe.' });
      await kvHDel(metaKey(user), id);
      await kvDel(dataKey(user, id));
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

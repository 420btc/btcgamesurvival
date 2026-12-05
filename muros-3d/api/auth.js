import {
  normUser, validUser, validPass, makePassword, checkPassword,
  findUser, saveUser, createSession, sessionUser, destroySession
} from '../server/auth.js';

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

export default async function handler(req, res) {
  try {
    const action = String(req.query.action || '');

    if (req.method === 'GET' && action === 'me') {
      const user = await sessionUser(tokenOf(req));
      if (!user) return send(res, 401, { error: 'Sesión caducada. Entra de nuevo.' });
      return send(res, 200, { user });
    }

    if (req.method !== 'POST') return send(res, 405, { error: 'Método no permitido.' });
    const body = bodyOf(req);

    if (action === 'register') {
      const user = normUser(body.user);
      const pass = String(body.pass == null ? '' : body.pass);
      if (!validUser(user)) return send(res, 400, { error: 'Usuario: 3–20 letras, números o guion bajo.' });
      if (!validPass(pass)) return send(res, 400, { error: 'La contraseña debe tener entre 6 y 64 caracteres.' });
      if (await findUser(user)) return send(res, 409, { error: 'Ese usuario ya existe. Prueba a entrar.' });
      const secret = makePassword(pass);
      const record = { u: user, salt: secret.salt, hash: secret.hash, created: Date.now() };
      await saveUser(user, record);
      const token = await createSession(user);
      return send(res, 200, { token, user });
    }

    if (action === 'login') {
      const user = normUser(body.user);
      const pass = String(body.pass == null ? '' : body.pass);
      if (!validUser(user) || !pass) return send(res, 400, { error: 'Escribe tu usuario y contraseña.' });
      const record = await findUser(user);
      if (!record || !checkPassword(pass, record)) {
        return send(res, 401, { error: 'Usuario o contraseña incorrectos.' });
      }
      const token = await createSession(user);
      return send(res, 200, { token, user });
    }

    if (action === 'logout') {
      await destroySession(tokenOf(req));
      return send(res, 200, { ok: 1 });
    }

    return send(res, 404, { error: 'Acción desconocida.' });
  } catch (e) {
    if (String(e && e.message) === 'KV_NOT_CONFIGURED') {
      return send(res, 503, { error: 'La nube no está configurada en el servidor.' });
    }
    console.error('auth', e);
    return send(res, 500, { error: 'No se pudo completar la operación. Inténtalo de nuevo.' });
  }
}

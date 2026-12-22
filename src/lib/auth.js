import crypto from 'crypto';

/**
 * Camada de autenticação administrativa e resolução de tenant (Multi-Tenant).
 *
 * Privilégios:
 * - Clientes da vitrine pública não possuem sessão administrativa e recebem 401
 *   ao tentar acessar qualquer rota /api/admin/*.
 * - A senha administrativa é verificada exclusivamente no servidor:
 *   1) Se `process.env.ADMIN_PASSWORD` estiver definida, ela prevalece sempre.
 *   2) Em ambiente de preview sem variável configurada, permite definição única
 *      (first-run claim) com hash scrypt + salt aleatório em memória, travando
 *      a rota de setup imediatamente após configurada.
 * - Sessões usam token HMAC-SHA256 assinado no servidor e enviado via
 *   `Authorization: Bearer <token>` (mantido apenas em memória no cliente).
 */

const sessionSecret = process.env.SESSION_SECRET || '';
if (
  (process.env.NODE_ENV === 'production' || process.env.VERCEL === '1') &&
  sessionSecret.length < 16
) {
  throw new Error('SESSION_SECRET precisa ter pelo menos 16 caracteres em produção.');
}
const SESSION_SECRET =
  sessionSecret.length >= 16 ? sessionSecret : crypto.randomBytes(32).toString('hex');

const DURACAO_SESSAO_MS = 12 * 60 * 60 * 1000; // 12 horas

let hashSenhaConfigurada = null; // { salt: string, hash: string }

function derivarScrypt(senha, salt) {
  return crypto.scryptSync(String(senha), salt, 64).toString('hex');
}

function compararSeguro(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function precisaConfigurarSenhaInicial() {
  const senhaEnv = (process.env.ADMIN_PASSWORD || '').trim();
  if (senhaEnv.length > 0) return false;
  return hashSenhaConfigurada === null;
}

export function validarChaveSetupAdmin(chaveInformada) {
  const chaveSetup = (process.env.ADMIN_SETUP_KEY || '').trim();
  if (chaveSetup.length < 32) return null;
  const hashInformado = crypto
    .createHash('sha256')
    .update(String(chaveInformada || ''), 'utf8')
    .digest('hex');
  const hashConfigurado = crypto.createHash('sha256').update(chaveSetup, 'utf8').digest('hex');
  return compararSeguro(hashInformado, hashConfigurado);
}

export function configurarSenhaInicialAdmin(novaSenha) {
  if (!precisaConfigurarSenhaInicial()) {
    return { ok: false, erro: 'A senha administrativa já foi configurada.' };
  }
  const senhaLimpa = String(novaSenha || '').trim();
  if (senhaLimpa.length < 6) {
    return { ok: false, erro: 'A senha deve ter pelo menos 6 caracteres.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = derivarScrypt(senhaLimpa, salt);
  hashSenhaConfigurada = { salt, hash };
  return { ok: true };
}

export function verificarSenhaAdmin(senhaInformada) {
  const senhaEnv = (process.env.ADMIN_PASSWORD || '').trim();
  const entrada = String(senhaInformada || '');

  if (senhaEnv.length > 0) {
    return compararSeguro(entrada, senhaEnv);
  }

  if (!hashSenhaConfigurada) {
    return false;
  }

  const hashTentativa = derivarScrypt(entrada, hashSenhaConfigurada.salt);
  return compararSeguro(hashTentativa, hashSenhaConfigurada.hash);
}

export function emitirTokenSessaoAdmin(lojaId = 1) {
  const payloadObj = {
    sub: 'admin',
    loja_id: Number(lojaId),
    papel: 'dono',
    exp: Date.now() + DURACAO_SESSAO_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const assinatura = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${assinatura}`;
}

export function verificarTokenSessaoAdmin(token) {
  if (!token || typeof token !== 'string') return null;
  const partes = token.split('.');
  if (partes.length !== 2) return null;
  const [payloadB64, assinatura] = partes;
  const esperada = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  if (!compararSeguro(assinatura, esperada)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    if (!payload.loja_id) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extrairTokenBearer(req) {
  const authHeader = req?.headers?.authorization || '';
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7).trim();
}

/**
 * Ponto centralizado multi-tenant:
 * Se houver sessão autenticada na requisição, lê o `loja_id` direto do token;
 * na Fase 1, permanece vinculado à Loja 1.
 */
export function getLojaIdAtual(req) {
  if (req?.adminSession?.loja_id) {
    return Number(req.adminSession.loja_id);
  }
  return 1;
}

export function getUsuarioAdminAtual() {
  return {
    nome: 'Gabrielly T. Dos Santos',
    cargo: 'Diretora · Loja 01',
    email: 'gabrielly@gabypratas.com.br',
    iniciais: 'GTS',
  };
}

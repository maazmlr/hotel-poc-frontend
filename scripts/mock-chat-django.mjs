#!/usr/bin/env node
/**
 * Mock Django chat API for local frontend testing. Not for production.
 *
 * Stands in for POST /api/chat/ and GET /api/chat/{session_id}/ (API-011).
 * Node built-ins only, in-memory sessions, fake data (Test Guest, test@example.com).
 *
 * Run:
 *   node scripts/mock-chat-django.mjs              # 127.0.0.1:8001
 *   PORT=8055 node scripts/mock-chat-django.mjs    # another port
 * Point the app at it:
 *   DJANGO_API_URL=http://127.0.0.1:8001 npm run dev
 *
 * Triggers (any message containing one; first match in this list wins):
 *   Replies:    mock:confirmed, mock:cancelled, mock:pending, mock:long,
 *               mock:urdu, mock:html, mock:slow (20 s)
 *   Errors:     mock:400, mock:429 (Retry-After), mock:500, mock:502,
 *               mock:503, mock:badjson, mock:badbooking
 *   Transport:  mock:drop-saved (stores, then drops the socket),
 *               mock:drop-lost (drops, stores nothing), mock:hang (never answers),
 *               mock:forget (replies, then deletes the session)
 *   Other:      echo reply with bold text and a list
 *
 * Logs only a POST counter.
 */

import { randomUUID } from 'node:crypto';
import http from 'node:http';

const TRIGGERS = [
  'mock:confirmed', 'mock:cancelled', 'mock:pending', 'mock:long', 'mock:urdu',
  'mock:html', 'mock:slow', 'mock:400', 'mock:429', 'mock:500', 'mock:502',
  'mock:503', 'mock:badjson', 'mock:badbooking', 'mock:drop-saved',
  'mock:drop-lost', 'mock:hang', 'mock:forget',
];

const UNAVAILABLE = 'The assistant is unavailable right now. Please try again later.';
const BUSY = 'The assistant is busy right now. Please try again in a minute.';
const SLOW_MS = 20_000;
const HOTEL_EN = 'Test Hotel';
const CHAT_PATH = '/api/chat/';
const CHAT_ITEM = /^\/api\/chat\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/$/;

/** @type {Map<string, {id: string, created_at: string, messages: {role: string, text: string, created_at: string}[]}>} */
const sessions = new Map();
let postCount = 0;

const nowIso = () => new Date().toISOString();

function sendJson(res, status, body, headers = {}) {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    ...headers,
  });
  res.end(text);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/** Mirrors DRF UUIDField: accepts hyphenated or hex-only, braces and urn:uuid: prefix. */
function normaliseUuid(value) {
  if (typeof value !== 'string') return null;
  const hex = value.replace(/^urn:uuid:/i, '').replace(/[{}-]/g, '');
  if (!/^[0-9a-f]{32}$/i.test(hex)) return null;
  const h = hex.toLowerCase();
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Mirrors ChatRequestSerializer. Returns DRF-style field errors or the cleaned values. */
function validateBody(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { non_field_errors: ['Invalid data. Expected a dictionary.'] } };
  }
  const errors = {};
  let message = '';
  if (!('message' in body)) {
    errors.message = ['This field is required.'];
  } else if (body.message === null) {
    errors.message = ['This field may not be null.'];
  } else if (typeof body.message !== 'string') {
    errors.message = ['Not a valid string.'];
  } else {
    const trimmed = body.message.trim();
    if (trimmed === '') errors.message = ['This field may not be blank.'];
    else if ([...trimmed].length > 1000) errors.message = ['Ensure this field has no more than 1000 characters.'];
    else message = trimmed;
  }
  let sessionId = null;
  if ('session_id' in body) {
    if (body.session_id === null) {
      errors.session_id = ['This field may not be null.'];
    } else {
      sessionId = normaliseUuid(body.session_id);
      if (sessionId === null) errors.session_id = ['Must be a valid UUID.'];
    }
  }
  if (Object.keys(errors).length > 0) return { errors };
  return { message, sessionId };
}

function fakeBooking(status, overrides = {}) {
  return {
    booking_reference: randomUUID(),
    status,
    guest: { full_name: 'Test Guest', email: 'test@example.com', phone: '+1 555 0100' },
    room_type: 1,
    room_type_name: 'Double Room',
    rate_plan: 1,
    rate_plan_name: 'Flexible',
    check_in: '2027-01-10',
    check_out: '2027-01-12',
    adults: 2,
    children: 0,
    rooms_count: 1,
    nightly_rate: '10000.00',
    total_nights: 2,
    total_price: '20000.00',
    currency: 'PKR',
    cancellation_type: 'flexible',
    cancellation_terms: 'Test data: free cancellation until 48 hours before check-in.',
    special_requests: '',
    ...overrides,
  };
}

const ok = (reply, extra = {}) => ({ kind: 'ok', reply, booking: null, ...extra });
const fail = (status, body, headers = {}) => ({ kind: 'fail', status, body, headers });

function defaultReply(message) {
  return [
    `You said: "${message}"`,
    'This is a **mock reply** from the local test server. Try a trigger such as:\n\n- mock:confirmed\n- mock:urdu\n- mock:html',
  ].join('\n\n');
}

const LONG_FILLER = 'Filler text from the mock server, used to check long replies, wrapping and scrolling.';

function outcomeFor(trigger, message) {
  switch (trigger) {
    case 'mock:confirmed':
      return ok('Mock reply (mock:confirmed): your test booking is confirmed.', {
        booking: fakeBooking('confirmed'),
      });
    case 'mock:cancelled':
      return ok('Mock reply (mock:cancelled): your test booking is cancelled.', {
        booking: fakeBooking('cancelled'),
      });
    case 'mock:pending':
      return ok('Mock reply (mock:pending): your test booking is pending.', {
        booking: fakeBooking('pending'),
      });
    case 'mock:long':
      return ok(
        ['Mock reply (mock:long).', ...Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1}. ${LONG_FILLER}`)].join('\n\n'),
      );
    case 'mock:urdu':
      return ok(
        [
          `${HOTEL_EN} میں خوش آمدید۔ آپ کی بکنگ کی تاریخ 10 جنوری 2027 ہے۔`,
          'مدد کے لیے +1 555 0100 پر رابطہ کریں۔',
          '- کمرہ دستیاب ہے',
          '- ناشتہ شامل ہے',
          '- منسوخی لچکدار ہے',
        ].join('\n'),
      );
    case 'mock:html':
      return ok(
        'Literal HTML (mock:html):\n\n<script>alert("mock")</script>\n\n<img src="x" onerror="alert(\'mock\')">\n\n<b>not bold</b> <a href="javascript:alert(1)">link</a>',
      );
    case 'mock:slow':
      return ok('Mock reply (mock:slow), sent after 20 seconds.', { delayMs: SLOW_MS });
    case 'mock:400':
      return fail(400, { message: ['Mock validation error (mock:400).'] });
    case 'mock:429':
      return fail(
        429,
        { detail: 'Request was throttled. Expected available in 30 seconds.' },
        { 'Retry-After': '30' },
      );
    case 'mock:500':
      return fail(500, { detail: 'Mock internal server error (mock:500).' });
    case 'mock:502':
      return fail(502, { detail: UNAVAILABLE });
    case 'mock:503':
      return fail(503, { detail: BUSY });
    case 'mock:badjson':
      return ok('Mock reply (mock:badjson): the response body is not valid JSON.', {
        rawBody: '{"session_id": "',
      });
    case 'mock:badbooking':
      return ok('Mock reply (mock:badbooking): the booking object is malformed.', {
        booking: { booking_reference: 12345, status: 'confirmed', guest: 'Test Guest' },
      });
    case 'mock:drop-saved':
      return ok('Mock reply (mock:drop-saved): stored, then the connection is dropped.', {
        dropAfterSave: true,
      });
    case 'mock:drop-lost':
      return { kind: 'drop-lost' };
    case 'mock:hang':
      return { kind: 'hang' };
    case 'mock:forget':
      return ok('Mock reply (mock:forget): this session is deleted after this reply.', { forget: true });
    default:
      return ok(defaultReply(message));
  }
}

function findTrigger(message) {
  const lower = message.toLowerCase();
  return TRIGGERS.find((trigger) => lower.includes(trigger)) ?? null;
}

/** Stores the guest's message and the reply. Only called for successful replies. */
function saveExchange(sessionId, userText, replyText) {
  let session = sessionId ? sessions.get(sessionId) : undefined;
  if (!session) {
    session = { id: randomUUID(), created_at: nowIso(), messages: [] };
    sessions.set(session.id, session);
  }
  session.messages.push({ role: 'user', text: userText, created_at: nowIso() });
  session.messages.push({ role: 'model', text: replyText, created_at: nowIso() });
  return session;
}

async function handlePost(req, res) {
  postCount += 1;
  console.log(`POST ${postCount}`);

  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch {
    return sendJson(res, 400, { detail: 'JSON parse error - Invalid JSON body.' });
  }

  const parsed = validateBody(body);
  if ('errors' in parsed) return sendJson(res, 400, parsed.errors);

  const { message, sessionId } = parsed;
  const outcome = outcomeFor(findTrigger(message), message);

  if (outcome.kind === 'fail') return sendJson(res, outcome.status, outcome.body, outcome.headers);
  if (outcome.kind === 'hang') return; // Never answers; the client's 90 s timeout is the test.
  if (outcome.kind === 'drop-lost') return req.socket.destroy();

  const finish = () => {
    const session = saveExchange(sessionId, message, outcome.reply);
    if (outcome.dropAfterSave) return req.socket.destroy();
    if (outcome.rawBody !== undefined) {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(outcome.rawBody);
    }
    sendJson(res, 200, { session_id: session.id, reply: outcome.reply, booking: outcome.booking });
    if (outcome.forget) sessions.delete(session.id);
  };

  if (outcome.delayMs) setTimeout(finish, outcome.delayMs);
  else finish();
}

function handleGet(res, sessionId) {
  const session = sessions.get(sessionId);
  if (!session) return sendJson(res, 404, { detail: 'Not found.' });
  sendJson(res, 200, { session_id: session.id, messages: session.messages });
}

async function route(req, res) {
  const { pathname } = new URL(req.url ?? '/', 'http://127.0.0.1');

  if (pathname === CHAT_PATH) {
    if (req.method !== 'POST') {
      return sendJson(res, 405, { detail: `Method "${req.method}" not allowed.` }, { Allow: 'POST' });
    }
    return handlePost(req, res);
  }

  const match = CHAT_ITEM.exec(pathname);
  if (match) {
    if (req.method !== 'GET') {
      return sendJson(res, 405, { detail: `Method "${req.method}" not allowed.` }, { Allow: 'GET' });
    }
    return handleGet(res, match[1]);
  }

  return sendJson(res, 404, { detail: 'Not found.' });
}

const port = Number(process.env.PORT || 8001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be an integer from 1 to 65535.');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  route(req, res).catch(() => {
    if (!res.headersSent) sendJson(res, 500, { detail: 'Mock internal error.' });
    else res.destroy();
  });
});

server.on('error', (error) => {
  console.error(`Cannot listen on 127.0.0.1:${port} (${error.code}).`);
  process.exit(1);
});

server.listen(port, '127.0.0.1');

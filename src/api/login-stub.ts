import { randomBytes } from 'node:crypto';
import { createServer, type IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';

export const apiUser = { name: 'some name', pass: 'password' };
export const MAX_FAILED_ATTEMPTS = 5;

/**
 * An in-memory implementation of the login contract in docs/API-LOGIN.md.
 * It exists because the assignment gives no real endpoint: it lets the scenarios run,
 * but says nothing about any real service. Set LOGIN_API_URL to test a real one.
 */
export async function startLoginStub(): Promise<{ url: string; stop: () => Promise<void> }> {
  const failedAttempts = new Map<string, number>();

  const handle = async (req: IncomingMessage): Promise<{ status: number; body: object; headers?: Record<string, string> }> => {
    if (req.url !== '/login') return { status: 404, body: { error: 'not_found' } };
    if (req.method !== 'POST') return { status: 405, body: { error: 'method_not_allowed' }, headers: { Allow: 'POST' } };
    if (!req.headers['content-type']?.startsWith('application/json')) return { status: 415, body: { error: 'unsupported_media_type' } };

    let raw = '';
    for await (const chunk of req) raw += String(chunk);
    let input: { name?: unknown; pass?: unknown } | null;
    try {
      input = JSON.parse(raw) as typeof input;
    } catch {
      return { status: 400, body: { error: 'invalid_json' } };
    }
    const { name, pass } = input ?? {};
    if (typeof name !== 'string' || typeof pass !== 'string' || !name.trim() || !pass) {
      return { status: 400, body: { error: 'invalid_request' } };
    }

    const failures = failedAttempts.get(name) ?? 0;
    if (failures >= MAX_FAILED_ATTEMPTS) return { status: 429, body: { error: 'too_many_attempts' }, headers: { 'Retry-After': '60' } };
    if (name !== apiUser.name || pass !== apiUser.pass) {
      failedAttempts.set(name, failures + 1);
      return { status: 401, body: { error: 'invalid_credentials' } };
    }
    failedAttempts.delete(name);
    return { status: 200, body: { token: randomBytes(32).toString('hex'), tokenType: 'Bearer', expiresIn: 3600 } };
  };

  const server = createServer((req, res) => {
    void handle(req).then(({ status, body, headers }) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers });
      res.end(JSON.stringify(body));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    stop: () => new Promise((resolve) => void server.close(() => resolve())),
  };
}

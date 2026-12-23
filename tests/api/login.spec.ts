import { randomUUID } from 'node:crypto';
import { MAX_FAILED_ATTEMPTS } from '../../src/api/login-stub';
import { expect, test } from '../../src/fixtures/api';

test.describe('POST /login', () => {
  test('API-01 valid credentials return a token', async ({ loginApi, user }) => {
    const response = await loginApi.login(user);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(response.headers()['cache-control']).toContain('no-store');
    expect(await response.json()).toEqual({
      token: expect.stringMatching(/^\S{20,}$/),
      tokenType: 'Bearer',
      expiresIn: expect.any(Number),
    });
  });

  test('API-02 a wrong password is rejected without a token', async ({ loginApi, user }) => {
    const response = await loginApi.login({ ...user, pass: 'wrong-password' });

    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({ error: 'invalid_credentials' });
  });

  test('API-03 an unknown user gets the same answer as a wrong password', async ({ loginApi, user }) => {
    const wrongPassword = await loginApi.login({ ...user, pass: 'wrong-password' });
    const unknownUser = await loginApi.login({ name: `unknown-${randomUUID()}`, pass: user.pass });

    expect(unknownUser.status()).toBe(wrongPassword.status());
    expect(await unknownUser.json()).toEqual(await wrongPassword.json());
  });

  const invalidBodies = [
    { title: 'name is missing', body: { pass: 'password' } },
    { title: 'pass is missing', body: { name: 'some name' } },
    { title: 'both values are empty', body: { name: '', pass: '' } },
    { title: 'a value has the wrong type', body: { name: 123, pass: true } },
  ];
  for (const { title, body } of invalidBodies) {
    test(`API-04 returns 400 when ${title}`, async ({ loginApi }) => {
      const response = await loginApi.login(body);

      expect(response.status()).toBe(400);
      expect(await response.json()).toEqual({ error: 'invalid_request' });
    });
  }

  test('API-05 malformed JSON returns 400', async ({ loginApi }) => {
    expect((await loginApi.sendRaw('{"name": "some name",')).status()).toBe(400);
  });

  test('API-06 a body that is not JSON returns 415', async ({ loginApi }) => {
    const response = await loginApi.sendRaw('name=some+name&pass=password', 'application/x-www-form-urlencoded');
    expect(response.status()).toBe(415);
  });

  test('API-07 GET is not allowed', async ({ loginApi }) => {
    const response = await loginApi.getLogin();

    expect(response.status()).toBe(405);
    expect(response.headers()['allow']).toContain('POST');
  });

  test('API-08 SQL injection does not bypass the login', async ({ loginApi }) => {
    const response = await loginApi.login({ name: "' OR '1'='1' --", pass: "' OR '1'='1" });
    expect(response.status()).toBe(401);
  });

  test('API-09 repeated failures are rate limited', async ({ loginApi }) => {
    const attempt = { name: `brute-force-${randomUUID()}`, pass: 'wrong-password' };
    for (let i = 0; i < MAX_FAILED_ATTEMPTS; i++) expect((await loginApi.login(attempt)).status()).toBe(401);

    const blocked = await loginApi.login(attempt);

    expect(blocked.status()).toBe(429);
    expect(Number(blocked.headers()['retry-after'])).toBeGreaterThan(0);
  });
});

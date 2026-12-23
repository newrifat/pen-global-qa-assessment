import { test as base, expect } from '@playwright/test';
import { LoginClient } from '../api/login-client';
import { apiUser, startLoginStub } from '../api/login-stub';

interface Fixtures {
  loginApi: LoginClient;
  user: { name: string; pass: string };
}

export const test = base.extend<Fixtures>({
  user: async ({}, use) => use({ name: process.env.LOGIN_API_NAME ?? apiUser.name, pass: process.env.LOGIN_API_PASS ?? apiUser.pass }),
  // One stub per test, so that failed attempts in one test cannot lock out another.
  loginApi: async ({ request }, use) => {
    const realUrl = process.env.LOGIN_API_URL;
    if (realUrl) return use(new LoginClient(request, realUrl));
    const stub = await startLoginStub();
    await use(new LoginClient(request, stub.url));
    await stub.stop();
  },
});

export { expect };

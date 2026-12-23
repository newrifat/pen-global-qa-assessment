import type { APIRequestContext, APIResponse } from '@playwright/test';

export class LoginClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string,
  ) {}

  /** Accepts any body, because the negative scenarios send incomplete ones. */
  login(body: object): Promise<APIResponse> {
    return this.sendRaw(JSON.stringify(body));
  }

  sendRaw(body: string, contentType = 'application/json'): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}/login`, {
      headers: { 'Content-Type': contentType, Accept: 'application/json' },
      data: Buffer.from(body),
    });
  }

  getLogin(): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/login`);
  }
}

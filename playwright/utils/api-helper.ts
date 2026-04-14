import { APIRequestContext } from '@playwright/test';

/**
 * Helper for direct API calls within Playwright tests.
 * Useful for test data setup/teardown without going through the UI.
 */
export class ApiHelper {
  private request: APIRequestContext;
  private baseURL: string;
  private token: string | null = null;

  constructor(request: APIRequestContext, baseURL: string) {
    this.request = request;
    this.baseURL = baseURL;
  }

  async authenticate(email: string, password: string): Promise<string> {
    const response = await this.request.post(`${this.baseURL}/api/auth/login`, {
      data: { email, password },
    });
    const body = await response.json();
    this.token = body.token;
    return this.token!;
  }

  private headers() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
    };
  }

  async createUser(userData: Record<string, unknown>) {
    return this.request.post(`${this.baseURL}/api/users`, {
      headers: this.headers(),
      data: userData,
    });
  }

  async deleteUser(userId: string) {
    return this.request.delete(`${this.baseURL}/api/users/${userId}`, {
      headers: this.headers(),
    });
  }

  async getUsers() {
    const response = await this.request.get(`${this.baseURL}/api/users`, {
      headers: this.headers(),
    });
    return response.json();
  }
}

import { BASE_URL, REQUEST_TIMEOUT_MS } from "./config";

/**
 * API Client placeholder
 * TODO: axios 설치 후 interceptors 추가
 */
class ApiClient {
  private baseURL: string;
  private timeout: number;

  constructor() {
    this.baseURL = BASE_URL;
    this.timeout = REQUEST_TIMEOUT_MS;
  }

  async get<T>(url: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${url}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(this.timeout),
    });
    return response.json();
  }

  async post<T>(url: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseURL}${url}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(this.timeout),
    });
    return response.json();
  }

  async patch<T>(url: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseURL}${url}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(this.timeout),
    });
    return response.json();
  }

  async delete<T>(url: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${url}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(this.timeout),
    });
    return response.json();
  }
}

export const apiClient = new ApiClient();

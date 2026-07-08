const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

class ApiClient {
  get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "GET" });
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) });
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: "PUT", body: JSON.stringify(body) });
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const isFormData = init.body instanceof FormData;
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: isFormData ? init.headers : { "Content-Type": "application/json", ...init.headers },
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? "API request failed");
    return payload as T;
  }
}

export const api = new ApiClient();

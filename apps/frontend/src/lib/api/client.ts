const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

class ApiClient {
  get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "GET" });
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) });
  }

  upload<T>(path: string, body: FormData, onProgress: (progress: number) => void): Promise<T> {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      const token = window.localStorage.getItem("auth_token");

      request.open("POST", `${API_URL}${path}`);
      if (token) request.setRequestHeader("Authorization", `Bearer ${token}`);
      request.upload.addEventListener("progress", event => {
        if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
      });
      request.addEventListener("load", () => {
        let payload: unknown;
        try {
          payload = JSON.parse(request.responseText);
        } catch {
          reject(new Error("Réponse invalide du serveur."));
          return;
        }

        if (request.status < 200 || request.status >= 300) {
          const message = typeof payload === "object" && payload !== null && "message" in payload
            ? String(payload.message)
            : "Impossible de téléverser le document.";
          reject(new Error(message));
          return;
        }

        onProgress(100);
        resolve(payload as T);
      });
      request.addEventListener("error", () => reject(new Error("Impossible de contacter le serveur.")));
      request.send(body);
    });
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, { method: "PUT", body: JSON.stringify(body) });
  }

  delete<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "DELETE" });
  }

  async download(path: string, filename = "document"): Promise<void> {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("auth_token") : null;
    const headers = new Headers();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${API_URL}${path}`, { headers });
    if (!response.ok) throw new Error("Impossible d'ouvrir le document.");

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const isFormData = init.body instanceof FormData;
    const token = typeof window !== "undefined" ? window.localStorage.getItem("auth_token") : null;
    const headers = new Headers(isFormData ? init.headers : { "Content-Type": "application/json", ...init.headers });
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? "API request failed");
    return payload as T;
  }
}

export const api = new ApiClient();

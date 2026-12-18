export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export const API_URL: string =
  (import.meta.env["VITE_API_URL"] as string | undefined) ?? "http://localhost:3000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new Error("Não foi possível conectar à API. Verifique se o servidor está online.");
  }
  if (!res.ok) {
    throw new Error(`A API respondeu com erro (${res.status}). Tente novamente.`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const listTasks = () => request<Task[]>("/tasks");

export const createTask = (title: string) =>
  request<Task>("/tasks", { method: "POST", body: JSON.stringify({ title }) });

export const toggleTask = (id: string) =>
  request<Task>(`/tasks/${encodeURIComponent(id)}/toggle`, { method: "PATCH" });

export const deleteTask = (id: string) =>
  request<void>(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });

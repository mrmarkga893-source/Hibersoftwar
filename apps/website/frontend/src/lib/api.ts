const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
).replace(/\/$/, '');

export interface SaveResult {
  id: string;
  createdAt: string;
  storage: 'supabase' | 'memory';
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      let message = 'The request could not be saved.';
      try {
        const data = (await response.json()) as { message?: string | string[] };
        if (Array.isArray(data.message)) message = data.message.join(', ');
        else if (data.message) message = data.message;
      } catch {
        // Keep the generic message when the API does not return JSON.
      }
      throw new Error(message);
    }

    return (await response.json()) as T;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function savePlan(payload: {
  need: string;
  services: string[];
  similarWork: string[];
}): Promise<SaveResult> {
  return post<SaveResult>('/api/planner', payload);
}

export function saveMessage(payload: {
  kind: 'contact' | 'career' | 'learning';
  [key: string]: string;
}): Promise<SaveResult> {
  return post<SaveResult>('/api/messages', payload);
}

export function saveNotification(payload: {
  email: string;
  courses: string[];
}): Promise<SaveResult> {
  return post<SaveResult>('/api/notifications', payload);
}

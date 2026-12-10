export interface User {
  name: string;
}

export interface SavedScore {
  game: string;
  score: number;
  name: string;
  at: number;
}

const USER_KEY = "av_user";
const SCORES_KEY = "av_scores";
const CHANGE_EVENT = "av:session-change";

function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as User).name === "string"
    ) {
      return { name: (parsed as User).name };
    }
  } catch {
    // JSON corrupto: se trata como invitado
  }
  return null;
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(USER_KEY);
  } catch {
    return null;
  }
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function readUser(): User | null {
  if (typeof window === "undefined") return null;
  return parseUser(readRaw());
}

export function writeUser(user: User): void {
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // localStorage bloqueado: se ignora
  }
  notify();
}

export function clearUser(): void {
  try {
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // localStorage bloqueado: se ignora
  }
  notify();
}

export function appendScore(entry: Omit<SavedScore, "at">): void {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(SCORES_KEY) || "[]",
    );
    const all: SavedScore[] = Array.isArray(parsed) ? parsed : [];
    all.push({ ...entry, at: Date.now() });
    window.localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {
    // localStorage bloqueado o JSON corrupto: se ignora
  }
}

// --- Store externo para useSyncExternalStore ---
// El snapshot es el string crudo (estable por valor); se parsea en el provider.

export function subscribeUser(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function getUserSnapshot(): string | null {
  return readRaw();
}

export function getServerUserSnapshot(): string | null {
  return null;
}

export { parseUser };

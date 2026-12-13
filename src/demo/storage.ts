// Base de datos local de la demo: cada colección se guarda como un arreglo JSON en
// localStorage. Sustituye a la base de datos en la nube de la versión en producción.
import { buildSeed } from './seed';

const PREFIX = 'carambola-demo:';
const SEEDED_KEY = `${PREFIX}seeded`;
const COLLECTIONS_KEY = `${PREFIX}collections`;

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

const keyOf = (resource: string) => `${PREFIX}db:${resource}`;

function knownCollections(): string[] {
  try {
    return JSON.parse(localStorage.getItem(COLLECTIONS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeSeed() {
  for (const resource of knownCollections()) localStorage.removeItem(keyOf(resource));
  const seed = buildSeed();
  for (const [resource, docs] of Object.entries(seed)) {
    localStorage.setItem(keyOf(resource), JSON.stringify(docs));
  }
  localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(Object.keys(seed)));
  localStorage.setItem(SEEDED_KEY, new Date().toISOString());
}

function ensureSeeded() {
  if (!localStorage.getItem(SEEDED_KEY)) writeSeed();
}

export function readCollection<T = any>(resource: string): T[] {
  ensureSeeded();
  try {
    return JSON.parse(localStorage.getItem(keyOf(resource)) || '[]');
  } catch {
    return [];
  }
}

export function writeCollection(resource: string, docs: unknown[]) {
  localStorage.setItem(keyOf(resource), JSON.stringify(docs));
  const known = knownCollections();
  if (!known.includes(resource)) {
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify([...known, resource]));
  }
  notify(resource);
}

// Se notifica en una tarea aparte, igual que un snapshot en tiempo real que llega
// después de la escritura: así el estado de los stores queda siempre consistente.
function notify(resource: string) {
  const set = listeners.get(resource);
  if (!set) return;
  setTimeout(() => set.forEach(fn => fn()), 0);
}

export function listen(resource: string, fn: Listener): () => void {
  if (!listeners.has(resource)) listeners.set(resource, new Set());
  listeners.get(resource)!.add(fn);
  return () => listeners.get(resource)?.delete(fn);
}

// Sincroniza entre pestañas abiertas de la demo.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(`${PREFIX}db:`)) return;
    notify(e.key.slice(`${PREFIX}db:`.length));
  });
}

/** Restablece todos los datos de la demo a los datos de ejemplo. */
export function resetDemo() {
  writeSeed();
  listeners.forEach((_set, resource) => notify(resource));
}

// Versión demo de la capa de datos: misma API pública que la versión en producción,
// pero los datos viven en localStorage (ver src/demo/storage.ts).
import { readCollection, writeCollection, listen } from '../demo/storage';

function cleanUndefined(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(cleanUndefined);
  }
  const cleaned: any = {};
  for (const key of Object.keys(obj)) {
    if (obj[key] !== undefined) {
      cleaned[key] = cleanUndefined(obj[key]);
    }
  }
  return cleaned;
}

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export const apiService = {
  async getAll<T>(resource: string): Promise<T[]> {
    return clone(readCollection<T>(resource));
  },

  async getOne<T>(resource: string, id: string | number): Promise<T> {
    const found = readCollection<any>(resource).find(d => d.id === id.toString());
    if (found) return clone(found) as T;
    throw new Error(`Document not found in ${resource}`);
  },

  async create<T>(resource: string, data: any): Promise<T> {
    const cleanedData = cleanUndefined(data);
    cleanedData.id = cleanedData.id?.toString() || generateId();
    const docs = readCollection<any>(resource).filter(d => d.id !== cleanedData.id);
    docs.push(cleanedData);
    writeCollection(resource, docs);
    return clone(cleanedData) as T;
  },

  async update<T>(resource: string, id: string | number, data: any): Promise<T> {
    const cleanedData = cleanUndefined(data);
    const docId = id.toString();
    const docs = readCollection<any>(resource);
    const index = docs.findIndex(d => d.id === docId);
    const merged = { ...(index !== -1 ? docs[index] : { id: docId }), ...cleanedData };
    if (index !== -1) docs[index] = merged;
    else docs.push(merged);
    writeCollection(resource, docs);
    return clone(merged) as T;
  },

  async delete(resource: string, id: string | number): Promise<void> {
    const docId = id.toString();
    writeCollection(resource, readCollection<any>(resource).filter(d => d.id !== docId));
  },

  subscribe<T>(resource: string, callback: (data: T[]) => void): () => void {
    const emit = () => callback(clone(readCollection<T>(resource)));
    const unsubscribe = listen(resource, emit);
    setTimeout(emit, 0);
    return unsubscribe;
  },
};

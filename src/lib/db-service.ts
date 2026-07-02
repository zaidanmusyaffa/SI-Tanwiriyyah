import { db } from './firebase';
import { collection, getDocs, query, orderBy, limit, QueryConstraint } from 'firebase/firestore';

// In-memory cache to prevent redundant database reads (Optimized Backend Layer)
const cache: Record<string, { data: any[], timestamp: number }> = {};
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes cache

export async function getOptimizedCollection(collectionName: string, queryConstraints: QueryConstraint[] = [], cacheKeyRaw?: string) {
  // Generate a safe cache key
  const cacheKey = cacheKeyRaw || collectionName;
  const now = Date.now();
  
  if (cache[cacheKey] && (now - cache[cacheKey].timestamp < CACHE_DURATION_MS)) {
    console.log(`[DB] Returning cached data for ${cacheKey}`);
    return cache[cacheKey].data;
  }

  console.log(`[DB] Fetching fresh data for ${cacheKey}`);
  const q = queryConstraints.length > 0 ? query(collection(db, collectionName), ...queryConstraints) : collection(db, collectionName);
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  cache[cacheKey] = {
    data,
    timestamp: now
  };
  
  return data;
}

export function invalidateCache(collectionName: string) {
  Object.keys(cache).forEach(key => {
    if (key.includes(collectionName)) {
      delete cache[key];
    }
  });
}

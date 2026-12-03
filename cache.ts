import AsyncStorage from '@react-native-async-storage/async-storage';

// Akiba ya data: inaonekana mara moja (hata bila mtandao), kisha inasasishwa nyuma ya pazia.
type Entry = { v: any; t: number };
const mem = new Map<string, Entry>();
const PFX = 'chuini.c.';
let timer: any = null;
const dirty = new Set<string>();

export async function hydrateCache() {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PFX));
    const pairs = await AsyncStorage.multiGet(keys);
    pairs.forEach(([k, raw]) => {
      if (!raw) return;
      try { mem.set(k.slice(PFX.length), JSON.parse(raw)); } catch {}
    });
  } catch {}
}

export const cacheGet = (key: string): any => (mem.get(key) ? mem.get(key)!.v : undefined);
export const cacheAge = (key: string): number => { const e = mem.get(key); return e ? Date.now() - e.t : Infinity; };

function flush() {
  timer = null;
  const keys = Array.from(dirty);
  dirty.clear();
  keys.forEach((k) => { const e = mem.get(k); if (e) AsyncStorage.setItem(PFX + k, JSON.stringify(e)).catch(() => {}); });
}
export function cacheSet(key: string, v: any) {
  mem.set(key, { v, t: Date.now() });
  dirty.add(key);
  if (!timer) timer = setTimeout(flush, 800); // andika kwa vipindi, si kila mara
}
// Baada ya kuhariri: data inabaki ionekane, lakini itapakuliwa upya kwenye mwonekano unaofuata.
export function cacheInvalidate() { mem.forEach((e) => { e.t = 0; }); }

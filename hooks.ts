import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { configured, supabase } from './supabase';
import { cacheAge, cacheGet, cacheSet } from './cache';

let inflight: Promise<void> | null = null;

export function useSettings() {
  const [s, setS] = useState<Record<string, string>>(cacheGet('settings') || {});
  useFocusEffect(useCallback(() => {
    if (!configured) return;
    if (cacheAge('settings') < 60000) { setS(cacheGet('settings') || {}); return; }
    if (!inflight) {
      inflight = Promise.resolve(supabase.from('settings').select('*')).then(({ data, error }) => {
        if (error || !data) return;
        const m: Record<string, string> = {};
        data.forEach((r: any) => { if (r.value) m[r.key] = r.value; });
        cacheSet('settings', m);
      }).finally(() => { inflight = null; });
    }
    inflight.then(() => setS(cacheGet('settings') || {}));
  }, []));
  return s;
}

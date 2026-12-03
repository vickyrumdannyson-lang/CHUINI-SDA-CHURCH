import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configured, supabase } from './supabase';
import { useAuth } from './auth';
import { cacheAge, cacheGet, cacheSet } from './cache';

const SEEN = 'chuini.notif.seen';
const HIDDEN = 'chuini.notif.hidden';

// Arifa za ndani ya app (kengele). Zisizosomwa = zilizoingia baada ya mara ya mwisho ulipofungua skrini ya Arifa.
export function useNotifications() {
  const { session } = useAuth();
  const [items, setItems] = useState<any[]>(cacheGet('notif') || []);
  const [seen, setSeen] = useState<string>('');
  const [hidden, setHidden] = useState<number[]>([]);

  const load = useCallback(async (force?: boolean) => {
    if (!configured) return;
    const s = (await AsyncStorage.getItem(SEEN)) || '';
    setSeen(s);
    try { setHidden(JSON.parse((await AsyncStorage.getItem(HIDDEN)) || '[]')); } catch {}
    if (!force && cacheAge('notif') < 30000) return;
    const { data, error } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(40);
    if (error || !data) return;
    setItems(data);
    cacheSet('notif', data);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load, session?.user?.id]));
  useEffect(() => { load(true); }, [session?.user?.id, load]);

  const shown = items.filter((n) => !hidden.includes(n.id));
  const unread = shown.filter((n) => !seen || n.created_at > seen).length;
  const markSeen = useCallback(async () => {
    const now = new Date().toISOString();
    await AsyncStorage.setItem(SEEN, now);
    setSeen(now);
  }, []);
  // Futa arifa: zile za mtu mmoja zinafutwa kwenye seva; za wote (matangazo) zinafichwa kwenye simu hii tu.
  const hide = useCallback(async (ids: number[]) => {
    const next = Array.from(new Set([...hidden, ...ids])).slice(-300);
    setHidden(next);
    try { await AsyncStorage.setItem(HIDDEN, JSON.stringify(next)); } catch {}
  }, [hidden]);
  const remove = useCallback(async (n: any) => {
    if (n.user_id) await supabase.from('notifications').delete().eq('id', n.id);
    await hide([n.id]);
  }, [hide]);
  const clearAll = useCallback(async () => {
    const mine = shown.filter((n) => n.user_id).map((n) => n.id);
    if (mine.length) await supabase.from('notifications').delete().in('id', mine);
    await hide(shown.map((n) => n.id));
  }, [shown, hide]);
  return { items: shown, unread, markSeen, reload: () => load(true), remove, clearAll };
}

import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { configured, supabase } from './supabase';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false } as any),
  });
} catch {}

const PUSH_KEY = 'chuini.push.on';
const LAST_KEY = 'chuini.push.last';
export const CHUINI_CHANNEL_ID = 'chuini_alerts_v2';
const CHANNEL = { name: 'Chuini SDA Alerts', description: 'Arifa za ujumbe, matangazo na taarifa za kanisa', importance: Notifications.AndroidImportance.MAX, sound: 'default', vibrationPattern: [0, 250, 250, 250], enableVibrate: true, showBadge: true } as any;

const PREFS_KEY = 'chuini.push.prefs';
export type PushPrefs = { chat: boolean; give: boolean; ann: boolean };
export const getPushPrefs = async (): Promise<PushPrefs> => {
  try { return { chat: true, give: true, ann: true, ...JSON.parse((await AsyncStorage.getItem(PREFS_KEY)) || '{}') }; } catch { return { chat: true, give: true, ann: true }; }
};
// Inahifadhi mapendeleo kwenye simu na kuyatuma kwa seva (inafanya kazi baada ya setup v11).
export async function setPushPrefs(p: PushPrefs) {
  await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(p)).catch(() => {});
  try {
    const tok = await Notifications.getDevicePushTokenAsync();
    if (tok && tok.data) await supabase.rpc('set_push_prefs', { p_token: String(tok.data), p_chat: p.chat, p_give: p.give, p_ann: p.ann });
  } catch {}
}

export const pushEnabled = async (): Promise<boolean> => (await AsyncStorage.getItem(PUSH_KEY).catch(() => null)) !== '0';

// Inaomba ruhusa ya arifa na kuhifadhi "token" ya simu kwenye Supabase. Haivunji app ikikosa Firebase.
export async function registerPush(lang: string, force?: boolean) {
  try {
    if (!configured || Platform.OS !== 'android') return;
    if (!(await pushEnabled())) return;
    await Notifications.setNotificationChannelAsync(CHUINI_CHANNEL_ID, CHANNEL);
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return;
    const tok = await Notifications.getDevicePushTokenAsync();
    if (!tok || !tok.data) return;
    const token = String(tok.data);
    const stamp = `${token}|${new Date().toISOString().slice(0, 10)}`;
    if (!force && (await AsyncStorage.getItem(LAST_KEY).catch(() => null)) === stamp) return; // si zaidi ya mara moja kwa siku
    const { error } = await supabase.rpc('register_push_token', { p_token: token, p_lang: lang });
    if (!error) {
      await AsyncStorage.setItem(LAST_KEY, stamp).catch(() => {});
      const p = await getPushPrefs(); // rudisha mapendeleo kwa token mpya
      if (!p.chat || !p.give || !p.ann) await supabase.rpc('set_push_prefs', { p_token: token, p_chat: p.chat, p_give: p.give, p_ann: p.ann });
    }
  } catch (e) {
    console.warn('[Chuini push] registration failed:', e);
  }
}

// Kuwasha / kuzima arifa za simu ndani ya app.
export async function setPushEnabled(on: boolean, lang: string) {
  await AsyncStorage.setItem(PUSH_KEY, on ? '1' : '0').catch(() => {});
  if (on) return registerPush(lang, true);
  try {
    const tok = await Notifications.getDevicePushTokenAsync();
    await supabase.rpc('unregister_push_token', { p_token: String(tok.data) });
    await AsyncStorage.removeItem(LAST_KEY).catch(() => {});
  } catch {}
}

// Inafungua ukurasa wa simu wa kuchagua mlio wa arifa za app hii.
export async function openSoundSettings() {
  try {
    await Notifications.setNotificationChannelAsync(CHUINI_CHANNEL_ID, CHANNEL);
    await Linking.sendIntent('android.settings.CHANNEL_NOTIFICATION_SETTINGS', [
      { key: 'android.provider.extra.APP_PACKAGE', value: 'org.chuinisda.app' },
      { key: 'android.provider.extra.CHANNEL_ID', value: CHUINI_CHANNEL_ID },
    ]);
  } catch {
    try { await Linking.openSettings(); } catch {}
  }
}

// Uchunguzi: inaonyesha hatua kwa hatua kama arifa zinafanya kazi, na kosa halisi likitokea.
export async function diagnosePush(lang: string): Promise<string> {
  const out: string[] = [];
  try {
    out.push('1. Supabase: ' + (configured ? 'imeunganishwa' : 'HAIJAUNGANISHWA'));
    if (Platform.OS !== 'android') return out.concat('Simu si Android').join('\n');
    await Notifications.setNotificationChannelAsync(CHUINI_CHANNEL_ID, CHANNEL);
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    out.push('2. Android channel: ' + CHUINI_CHANNEL_ID);
    out.push('2. Ruhusa ya arifa: ' + status);
    if (status !== 'granted') return out.join('\n');
    let token = '';
    try {
      const tok = await Notifications.getDevicePushTokenAsync();
      token = String(tok && tok.data ? tok.data : '');
      out.push('3. Token ya Firebase: ' + (token ? 'imepatikana (' + token.slice(0, 10) + '...)' : 'TUPU'));
    } catch (e: any) {
      out.push('3. Token ya Firebase: KOSA: ' + (e && e.message ? e.message : String(e)));
      return out.join('\n');
    }
    if (!token) return out.join('\n');
    const { error } = await supabase.rpc('register_push_token', { p_token: token, p_lang: lang });
    out.push('4. Kuhifadhi Supabase: ' + (error ? 'KOSA: ' + error.message : 'imefanikiwa'));
  } catch (e: any) {
    out.push('KOSA: ' + (e && e.message ? e.message : String(e)));
  }
  return out.join('\n');
}

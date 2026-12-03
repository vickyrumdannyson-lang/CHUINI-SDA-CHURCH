import { Platform } from 'react-native';
import { configured, supabase } from './supabase';
import { VERSION_CODE, VERSION_NAME } from './version';

let last = '';
let lastAt = 0;
// Inatuma ripoti ya hitilafu kwenye Supabase (jedwali app_errors) ili msimamizi ajue app ikiharibika.
export function logError(e: any, where = '') {
  try {
    if (!configured) return;
    const msg = String((e && e.message) || e || 'unknown').slice(0, 800);
    const now = Date.now();
    if (msg === last && now - lastAt < 60000) return;
    last = msg; lastAt = now;
    supabase.rpc('log_app_error', {
      p_message: (where ? `[${where}] ` : '') + msg,
      p_stack: String((e && e.stack) || '').slice(0, 3000),
      p_version: `${VERSION_NAME} (${VERSION_CODE})`,
      p_platform: Platform.OS,
    }).then(() => {}, () => {});
  } catch {}
}

export function installErrorLogging() {
  try {
    const EU = (globalThis as any).ErrorUtils;
    if (!EU || !EU.setGlobalHandler) return;
    const prev = EU.getGlobalHandler ? EU.getGlobalHandler() : null;
    EU.setGlobalHandler((e: any, fatal?: boolean) => {
      logError(e, fatal ? 'fatal' : 'js');
      if (prev) prev(e, fatal);
    });
  } catch {}
}

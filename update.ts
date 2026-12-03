import AsyncStorage from '@react-native-async-storage/async-storage';
import { VERSION_CODE } from './version';

const REPO = 'vickyrumdannyson-lang/CHUINI-SDA-CHURCH';
const VERSION_FILE = `https://github.com/${REPO}/releases/latest/download/version.json`; // faili dogo, halina kikomo cha API
const API = `https://api.github.com/repos/${REPO}/releases/latest`;
const DOWNLOAD = `https://github.com/${REPO}/releases/latest/download/Chuini-SDA-Church.apk`;
const SKIP_KEY = 'chuini.update.skip';

export type UpdateResult = { status: 'new' | 'current' | 'error' | 'noinfo'; code?: number; url?: string };

async function getJson(url: string, headers?: Record<string, string>) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url, { headers, signal: ctl.signal });
    if (!r.ok) return { ok: false, status: r.status, json: null as any };
    return { ok: true, status: r.status, json: await r.json() };
  } finally { clearTimeout(timer); }
}

// Njia 1: version.json kwenye Release (haina kikomo). Njia 2: GitHub API (maelezo ya release yana "versionCode: N").
export async function checkUpdate(): Promise<UpdateResult> {
  let reached = false;
  try {
    const a = await getJson(VERSION_FILE);
    reached = true;
    const code = a.ok ? parseInt(String(a.json && a.json.versionCode), 10) : NaN;
    if (code) return code > VERSION_CODE ? { status: 'new', code, url: DOWNLOAD } : { status: 'current', code };
  } catch {}
  try {
    const b = await getJson(API, { Accept: 'application/vnd.github+json' });
    reached = true;
    if (b.ok) {
      const m = /versionCode:\s*(\d+)/.exec(String(b.json && b.json.body ? b.json.body : ''));
      if (m) {
        const code = parseInt(m[1], 10);
        const asset = Array.isArray(b.json.assets) ? b.json.assets.find((x: any) => String(x.name).endsWith('.apk')) : null;
        const url = asset && asset.browser_download_url ? String(asset.browser_download_url) : DOWNLOAD;
        return code > VERSION_CODE ? { status: 'new', code, url } : { status: 'current', code };
      }
    }
  } catch {}
  return { status: reached ? 'noinfo' : 'error' };
}

export const skippedCode = async (): Promise<number> => {
  try { return parseInt((await AsyncStorage.getItem(SKIP_KEY)) || '0', 10) || 0; } catch { return 0; }
};
export const skipCode = async (code: number) => { try { await AsyncStorage.setItem(SKIP_KEY, String(code)); } catch {} };

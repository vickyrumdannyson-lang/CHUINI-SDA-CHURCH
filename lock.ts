import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

const KEY = 'chuini.lock.giving';
let unlockedAt = 0;

export const getLock = async (): Promise<boolean> => (await AsyncStorage.getItem(KEY).catch(() => null)) === '1';
export const setLock = async (on: boolean) => { await AsyncStorage.setItem(KEY, on ? '1' : '0').catch(() => {}); unlockedAt = 0; };
export async function canLock(): Promise<boolean> {
  try { return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync()); } catch { return false; }
}
// Alama ya kidole / uso / PIN ya simu. Ikishafunguliwa, inakumbukwa dakika 2.
export async function unlock(prompt: string): Promise<boolean> {
  if (Date.now() - unlockedAt < 120000) return true;
  try {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: prompt });
    if (r.success) unlockedAt = Date.now();
    return !!r.success;
  } catch { return true; }
}

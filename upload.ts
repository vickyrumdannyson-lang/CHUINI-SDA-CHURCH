import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

const clean = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80) || 'file';

async function put(bucket: string, path: string, uri: string, mime: string): Promise<string> {
  const body = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from(bucket).upload(path, body, { contentType: mime, upsert: false });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export type ChatUpload = { path: string; type: 'image' | 'audio' | 'file'; name: string; mime: string; durationMs?: number };
async function uploadChatAsset(conversationId: number, userId: string, uri: string, name: string, mime: string, type: ChatUpload['type'], durationMs?: number): Promise<ChatUpload> {
  const ext = (name.split('.').pop() || (type === 'image' ? 'jpg' : type === 'audio' ? 'm4a' : 'bin')).replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);
  const path = `${conversationId}/${userId}/${Date.now()}-${clean(name || 'attachment')}.${ext}`;
  const body = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from('chat-media').upload(path, body, { contentType: mime || 'application/octet-stream', upsert: false });
  if (error) throw error;
  return { path, type, name, mime, durationMs };
}

export async function pickChatImage(conversationId: number, userId: string, camera = false): Promise<ChatUpload | null> {
  if (camera) {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('Ruhusa ya kamera haijatolewa.');
  } else {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) throw new Error('Ruhusa ya picha haijatolewa.');
  }
  const r = camera
    ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.78 })
    : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.78 });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  return uploadChatAsset(conversationId, userId, a.uri, a.fileName || `picha-${Date.now()}.jpg`, a.mimeType || 'image/jpeg', 'image');
}

export async function pickChatFile(conversationId: number, userId: string): Promise<ChatUpload | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'], copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.[0]) return null;
  const f = r.assets[0];
  return uploadChatAsset(conversationId, userId, f.uri, f.name || 'nyaraka', f.mimeType || 'application/octet-stream', 'file');
}

export async function uploadChatRecording(conversationId: number, userId: string, uri: string, durationMs: number): Promise<ChatUpload> {
  return uploadChatAsset(conversationId, userId, uri, `voice-${Date.now()}.m4a`, 'audio/mp4', 'audio', durationMs);
}

export async function signedChatMedia(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from('chat-media').createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

// Existing church media upload helpers.
export async function pickAndUpload(folder: string): Promise<string | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.[0]) return null;
  const f = res.assets[0];
  return put('files', `${folder}/${Date.now()}-${clean(f.name || 'file')}`, f.uri, f.mimeType || 'application/octet-stream');
}
export async function pickAvatar(userId: string): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  return put('avatars', `${userId}/avatar-${Date.now()}.jpg`, a.uri, a.mimeType || 'image/jpeg');
}
export async function pickBackground(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [9, 16], quality: 0.7 });
  if (r.canceled || !r.assets?.[0]) return null;
  const uri = r.assets[0].uri;
  try { const FS = await import('expo-file-system/legacy'); const dest = `${FS.documentDirectory}background-${Date.now()}.jpg`; await FS.copyAsync({ from: uri, to: dest }); return dest; } catch { return uri; }
}
export async function pickImageAndUpload(folder: string): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5, allowsEditing: false });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  return put('files', `${folder}/${Date.now()}.jpg`, a.uri, a.mimeType || 'image/jpeg');
}
export async function pickVideoAndUpload(folder: string): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: false, quality: 1 });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  const maxVideoBytes = 1536 * 1024 * 1024;
  if (a.fileSize && a.fileSize > maxVideoBytes) throw new Error('Video imezidi kikomo cha app cha GB 1.5.');
  const ext = (a.mimeType || 'video/mp4').includes('quicktime') ? 'mov' : 'mp4';
  return put('files', `${folder}/${Date.now()}.${ext}`, a.uri, a.mimeType || 'video/mp4');
}

// Kazi safi (hazitegemei React Native) za orodha ya mazungumzo: zinajaribiwa kwenye tests/.
export type Msg = { id: number; created_at: string; sender_id?: string | null; sender_name?: string | null; body: string; edited_at?: string | null; media_url?: string | null; media_type?: 'image' | 'audio' | 'file' | null; media_name?: string | null; duration_ms?: number | null };
export type Row =
  | { type: 'day'; key: string; at: string }
  | { type: 'msg'; key: string; msg: Msg; mine: boolean; first: boolean };

const dayKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };

// Ujumbe wa zamani juu, mpya chini; kila siku mpya ina kichwa; jina la mtumaji linaonyeshwa mara moja kwa kundi.
export function buildRows(msgs: Msg[], me?: string): Row[] {
  const out: Row[] = [];
  let prevDay = '';
  let prevSender: string | null | undefined;
  for (const m of msgs) {
    const dk = dayKey(m.created_at);
    if (dk !== prevDay) { out.push({ type: 'day', key: 'd' + dk, at: m.created_at }); prevDay = dk; prevSender = undefined; }
    out.push({ type: 'msg', key: 'm' + m.id, msg: m, mine: !!me && m.sender_id === me, first: m.sender_id !== prevSender });
    prevSender = m.sender_id;
  }
  return out;
}

// Inaunganisha ujumbe mpya kutoka seva na wa zamani ulio kwenye simu, bila kurudia na bila kuacha ujumbe uliofutwa.
export function mergeLatest(old: Msg[], fresh: Msg[]): Msg[] {
  if (!fresh.length) return old;
  const min = Math.min(...fresh.map((m) => m.id));
  const keep = old.filter((m) => m.id < min);
  const map = new Map<number, Msg>();
  [...keep, ...fresh].forEach((m) => map.set(m.id, m));
  // ujumbe uliotumwa sasa hivi (bado haujafika kwenye `fresh`) usipotee
  old.forEach((m) => { if (m.id >= min && !map.has(m.id) && m.id > Math.max(...fresh.map((x) => x.id))) map.set(m.id, m); });
  return Array.from(map.values()).sort((a, b) => a.id - b.id);
}

export const prependOlder = (old: Msg[], older: Msg[]): Msg[] => {
  const map = new Map<number, Msg>();
  [...older, ...old].forEach((m) => map.set(m.id, m));
  return Array.from(map.values()).sort((a, b) => a.id - b.id);
};

export function dayLabel(iso: string, now: Date, labels: { today: string; yesterday: string }, fmt: (iso: string) => string): string {
  const d = new Date(iso);
  const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((t0 - d0) / 86400000);
  if (diff === 0) return labels.today;
  if (diff === 1) return labels.yesterday;
  return fmt(iso);
}

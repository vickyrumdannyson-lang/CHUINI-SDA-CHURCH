// Hesabu za ripoti ya michango. Kazi safi (hazitegemei React Native) ili zijaribiwe kwenye tests/.
export const CATS = ['tithe', 'offering', 'building', 'sabbath', 'other'] as const;
export type Cat = (typeof CATS)[number];
export type Contribution = {
  id: number; total: number | string; items?: Record<string, any> | null; account?: string | null; reference?: string | null;
  status: string; created_at: string; giver_name?: string | null;
};
export type Period = 'month' | 'last' | 'year' | 'all';

const pad = (n: number) => String(n).padStart(2, '0');
export const money = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// Mpaka wa kipindi (saa za simu). `to` si pamoja (exclusive).
export function periodRange(p: Period, now = new Date()): { from?: string; to?: string } {
  const y = now.getFullYear(), m = now.getMonth();
  if (p === 'all') return {};
  if (p === 'year') return { from: new Date(y, 0, 1).toISOString(), to: new Date(y + 1, 0, 1).toISOString() };
  if (p === 'month') return { from: new Date(y, m, 1).toISOString(), to: new Date(y, m + 1, 1).toISOString() };
  return { from: new Date(y, m - 1, 1).toISOString(), to: new Date(y, m, 1).toISOString() };
}

export const monthKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };

export type Summary = { count: number; total: number; byCat: Record<string, number>; byAccount: Record<string, number>; byMonth: [string, number][] };

export function summarize(rows: Contribution[], onlyStatus = 'confirmed'): Summary {
  const s: Summary = { count: 0, total: 0, byCat: {}, byAccount: {}, byMonth: [] };
  const months = new Map<string, number>();
  for (const r of rows) {
    if (onlyStatus && r.status !== onlyStatus) continue;
    const tot = Number(r.total) || 0;
    s.count++; s.total += tot;
    for (const c of CATS) { const v = Number(r.items && r.items[c]) || 0; if (v) s.byCat[c] = (s.byCat[c] || 0) + v; }
    const acc = r.account || '—';
    s.byAccount[acc] = (s.byAccount[acc] || 0) + tot;
    const k = monthKey(r.created_at);
    months.set(k, (months.get(k) || 0) + tot);
  }
  s.byMonth = Array.from(months.entries()).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return s;
}

// Seli inayoanza na = + - @ inaweza kuwa fomula kwenye Excel; tunaibadilisha kuwa maandishi tu. Pia tunalinda koma na nukuu.
export const csvCell = (v: any): string => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

export type CsvLabels = { date: string; giver: string; total: string; account: string; reference: string; status: string; cats: Record<string, string> };
export function toCsv(rows: Contribution[], L: CsvLabels): string {
  const head = [L.date, L.giver, ...CATS.map((c) => L.cats[c] || c), L.total, L.account, L.reference, L.status];
  const lines = [head.map(csvCell).join(',')];
  for (const r of rows) {
    const d = new Date(r.created_at);
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    lines.push([date, r.giver_name || '', ...CATS.map((c) => (Number(r.items && r.items[c]) || '')), Number(r.total) || 0, r.account || '', r.reference || '', r.status].map(csvCell).join(','));
  }
  return lines.join('\n');
}

// Maandishi ya muhtasari (kwa kushiriki WhatsApp / barua pepe).
export function summaryText(title: string, s: Summary, catLabel: (c: string) => string, labels: { total: string; count: string; byAccount: string; byMonth: string }): string {
  const out = [title, ''];
  CATS.filter((c) => s.byCat[c]).forEach((c) => out.push(`${catLabel(c)}: TZS ${money(s.byCat[c])}`));
  out.push('', `${labels.total}: TZS ${money(s.total)}`, `${labels.count}: ${s.count}`);
  const acc = Object.entries(s.byAccount).sort((a, b) => b[1] - a[1]);
  if (acc.length) { out.push('', labels.byAccount + ':'); acc.forEach(([k, v]) => out.push(`- ${k}: TZS ${money(v)}`)); }
  if (s.byMonth.length > 1) { out.push('', labels.byMonth + ':'); s.byMonth.forEach(([k, v]) => out.push(`- ${k}: TZS ${money(v)}`)); }
  return out.join('\n');
}

// Supabase hurudisha hadi safu 1000 kwa ombi moja; tunasoma kurasa zote.
export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: any }>, size = 1000, max = 20000): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; from < max; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) throw error;
    if (!data || !data.length) break;
    out.push(...data);
    if (data.length < size) break;
  }
  return out;
}

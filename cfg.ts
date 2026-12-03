import { Cfg } from './crud';
import { days, dayName, fullDate, shortDate } from './date';

const cats = ['Rasmi', 'Idara', 'Msiba', 'Harusi', 'Ibada Maalum', 'Maendeleo ya Kanisa', 'Konferensi / ZFS', 'Mengine'];
const galCats = ['Ibada ya Sabato', 'Matukio ya Kanisa', 'Kwaya', 'Vijana', 'Uinjilisti', 'Ubatizo', 'Huduma kwa Jamii', 'Mengine'];
const lk = { key: 'url', label: 'f.link' };
const cat = (t: (k: string) => string, c?: string) => (c ? t('opt.' + c) : '');
// namba ya simu -> tarakimu tu, na 07xxxxxxxx -> 2557xxxxxxxx
const digits = (n?: string) => {
  const d = String(n || '').replace(/\D/g, '');
  return d.length === 10 && d.startsWith('0') ? '255' + d.slice(1) : d;
};

export const announcements: Cfg = {
  table: 'announcements', empty: 'empty.ann',
  fields: [{ key: 'title', label: 'f.title', req: true }, { key: 'category', label: 'f.category', type: 'select', options: cats }, { key: 'body', label: 'f.body', type: 'area' }, { key: 'pinned', label: 'f.pinned', type: 'bool' }, { key: 'expires_at', label: 'f.expires', type: 'dt' }, lk],
  title: (r) => (r.pinned ? '📌 ' : '') + r.title, sub: (r, t) => [cat(t, r.category), shortDate(r.created_at)].filter(Boolean).join(' · '), extra: (r) => r.body,
  sort: (a, b) => Number(b.pinned) - Number(a.pinned) || b.created_at.localeCompare(a.created_at),
  visible: (r) => !r.expires_at || new Date(r.expires_at) >= new Date(),
  share: (r) => [r.title, r.body, '— Chuini SDA Church'].filter(Boolean).join('\n\n'),
};
export const weekly: Cfg = {
  table: 'events', eq: { kind: 'weekly' }, empty: 'e.weekly',
  fields: [{ key: 'title', label: 'f.activity', req: true }, { key: 'weekday', label: 'f.day', type: 'select', options: days, idx: true, req: true }, { key: 'time_text', label: 'f.time' }, { key: 'venue', label: 'f.venue' }, { key: 'department', label: 'f.dept' }, { key: 'description', label: 'f.body', type: 'area' }],
  title: (r) => r.title, sub: (r) => [r.time_text, r.venue].filter(Boolean).join(' · '), extra: (r, t) => [r.department && `${t('x.dept')} ${r.department}`, r.description].filter(Boolean).join('\n'),
  group: (r) => dayName(r.weekday), sort: (a, b) => a.weekday - b.weekday || (a.time_text || '').localeCompare(b.time_text || ''),
};
export const events: Cfg = {
  table: 'events', eq: { kind: 'event' }, order: 'start_at', asc: true, empty: 'empty.events',
  fields: [{ key: 'title', label: 'f.event', req: true }, { key: 'start_at', label: 'f.eventDate', type: 'dt', req: true }, { key: 'venue', label: 'f.venue' }, { key: 'department', label: 'f.dept' }, { key: 'description', label: 'f.body', type: 'area' }],
  title: (r) => r.title, sub: (r) => fullDate(r.start_at), extra: (r, t) => [r.venue && `📍 ${r.venue}`, r.department && `${t('x.dept')} ${r.department}`, r.description].filter(Boolean).join('\n'),
  visible: (r) => new Date(r.start_at).getTime() >= Date.now() - 86400000,
  share: (r) => [r.title, fullDate(r.start_at), r.venue && `📍 ${r.venue}`, r.description, '— Chuini SDA Church'].filter(Boolean).join('\n'),
  actions: (r, t) => {
    if (!r.start_at) return [];
    const st = new Date(r.start_at);
    const en = new Date(st.getTime() + 3600000);
    const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(r.title)}&dates=${f(st)}/${f(en)}&location=${encodeURIComponent(r.venue || '')}&details=${encodeURIComponent(r.description || '')}`;
    return [{ label: t('cal.add'), url }];
  },
};
export const departments: Cfg = {
  chat: true,
  table: 'departments', order: 'name', asc: true, empty: 'e.depts',
  fields: [{ key: 'name', label: 'f.deptName', req: true }, { key: 'description', label: 'f.body', type: 'area' }, { key: 'leaders', label: 'f.leaders' }, { key: 'leader_phone', label: 'f.leaderPhone' }, { key: 'leader_whatsapp', label: 'f.leaderWa' }, { key: 'activities', label: 'f.activities', type: 'area' }, lk],
  title: (r) => r.name, sub: (r, t) => (r.leaders ? `${t('x.leaders')} ${r.leaders}` : ''), extra: (r, t) => [r.description, r.activities && `${t('x.activities')} ${r.activities}`].filter(Boolean).join('\n\n'),
  actions: (r, t) => {
    const out: { label: string; url: string }[] = [];
    if (digits(r.leader_phone)) out.push({ label: t('d.call'), url: `tel:+${digits(r.leader_phone)}` });
    const wa = digits(r.leader_whatsapp) || digits(r.leader_phone);
    if (wa) out.push({ label: t('d.wa'), url: `https://wa.me/${wa}?text=${encodeURIComponent(t('d.waText', { d: r.name }))}` });
    return out;
  },
};
export const resource = (kind: string, empty: string): Cfg => ({
  table: 'resources', eq: { kind }, search: true, empty,
  fields: [{ key: 'title', label: 'f.resTitle', req: true }, { key: 'author', label: 'f.author' }, { key: 'body', label: 'f.text', type: 'area' }, lk],
  title: (r) => r.title, sub: (r) => r.author, extra: (r) => r.body,
  share: (r) => [r.title, r.author, r.url, '— Chuini SDA Church'].filter(Boolean).join('\n'),
});
export const gallery: Cfg = {
  table: 'gallery', empty: 'e.gallery',
  fields: [{ key: 'title', label: 'f.title', req: true }, { key: 'category', label: 'f.group', type: 'select', options: galCats }, { key: 'url', label: 'f.mediaLink', req: true }],
  title: (r) => r.title, sub: (r, t) => cat(t, r.category),
};
export const books: Cfg = {
  table: 'books', empty: 'e.books',
  fields: [{ key: 'title', label: 'f.bookName', req: true }, { key: 'author', label: 'f.writer' }, { key: 'description', label: 'f.body', type: 'area' }, { key: 'price', label: 'f.price' }, { key: 'available', label: 'f.available', type: 'bool' }, { key: 'url', label: 'f.coverLink' }],
  title: (r) => r.title, sub: (r) => [r.author, r.price].filter(Boolean).join(' · '), extra: (r, t) => [r.description, r.available ? t('x.available') : t('x.unavailable')].filter(Boolean).join('\n'),
};
// setting keys; labels are translated as 'sk.<key>'
export const settingKeys: string[] = [
  'welcome', 'verse_text', 'verse_ref', 'mission', 'vision', 'values', 'about_history', 'leadership',
  'phone', 'whatsapp', 'email', 'address', 'maps_url', 'youtube_url', 'instagram_url', 'facebook_url', 'tiktok_url',
];

// ---- Viongozi wa kanisa (GC hadi kanisa la mtaa)
const levels = ['Konferensi Kuu (GC)', 'Divisheni', 'Muungano (STUM)', 'Field (ZFS)', 'Kanisa la Chuini'];
const optT = (t: (k: string) => string, c?: string) => { const x = t('opt.' + c); return x === 'opt.' + c ? String(c || '') : x; };
export const leaders: Cfg = {
  table: 'church_leaders', order: 'sort_order', asc: true, manage: 'admin', empty: 'e.leaders',
  fields: [
    { key: 'level', label: 'f.level', type: 'select', options: levels, req: true },
    { key: 'position', label: 'f.position', req: true },
    { key: 'name', label: 'ac.fullName', req: true },
    { key: 'phone', label: 'f.phone' },
    { key: 'sort_order', label: 'f.order', type: 'int' },
    { key: 'url', label: 'f.photoLink' },
  ],
  title: (r) => r.name, sub: (r) => r.position, extra: (r) => r.phone || '',
  group: (r, t) => optT(t, r.level),
  sort: (a, b) => levels.indexOf(a.level) - levels.indexOf(b.level) || (a.sort_order ?? 0) - (b.sort_order ?? 0),
  image: (r) => r.url,
  actions: (r, t) => {
    const out: { label: string; url: string }[] = [];
    const d = digits(r.phone);
    if (d) { out.push({ label: t('d.call'), url: `tel:+${d}` }); out.push({ label: t('ct.whatsapp'), url: `https://wa.me/${d}` }); }
    return out;
  },
};

// ---- Akaunti za sadaka (benki / simu)
export const givingAccounts: Cfg = {
  table: 'giving_accounts', order: 'sort_order', asc: true, manage: 'admin', empty: 'gv.noAccounts',
  fields: [
    { key: 'provider', label: 'f.provider', req: true },
    { key: 'account_name', label: 'f.accName' },
    { key: 'account_number', label: 'f.accNumber', req: true },
    { key: 'instructions', label: 'f.instr', type: 'area' },
    { key: 'sort_order', label: 'f.order', type: 'int' },
  ],
  title: (r) => r.provider, sub: (r) => r.account_name || '', extra: (r) => [r.account_number, r.instructions].filter(Boolean).join('\n'),
};

import { DAYS, MONTHS, getLang } from './i18n';

// Swahili day names: used only as the option list (values are stored as day index 0-6)
export const days = DAYS.sw;
const p = (n: number) => String(n).padStart(2, '0');
export const dayName = (i: number) => DAYS[getLang()][i] ?? '';
export const monthName = (i: number) => MONTHS[getLang()][i] ?? '';
export const shortDate = (iso?: string) => { if (!iso) return ''; const d = new Date(iso); return `${d.getDate()} ${monthName(d.getMonth())} ${d.getFullYear()}`; };
export const fullDate = (iso?: string) => { if (!iso) return ''; const d = new Date(iso); return `${dayName(d.getDay())}, ${shortDate(iso)} · ${p(d.getHours())}:${p(d.getMinutes())}`; };
export const todayLabel = () => { const d = new Date(); return `${dayName(d.getDay())}, ${d.getDate()} ${monthName(d.getMonth())} ${d.getFullYear()}`; };
export const toInput = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
export const fromInput = (s: string) => { const d = new Date(s.trim().replace(' ', 'T')); return isNaN(+d) ? null : d.toISOString(); };

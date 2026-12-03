import test from 'node:test';
import assert from 'node:assert/strict';
import { csvCell, fetchAll, money, periodRange, summarize, summaryText, toCsv } from '../src/report';
import { buildRows, dayLabel, mergeLatest, prependOlder } from '../src/chatlist';

const row = (id: number, total: number, items: any, account: string, status = 'confirmed', at = '2026-11-15T10:00:00') => ({ id, total, items, account, status, created_at: at, giver_name: 'Juma', reference: 'R' + id });

test('money groups thousands', () => { assert.equal(money(1234567), '1,234,567'); assert.equal(money(950), '950'); });

test('summarize counts only confirmed and splits by category/account/month', () => {
  const s = summarize([
    row(1, 15000, { tithe: 10000, offering: 5000 }, 'M-Pesa'),
    row(2, 2000, { other: 2000, other_label: 'gari' }, 'cash', 'confirmed', '2026-12-01T09:00:00'),
    row(3, 99999, { tithe: 99999 }, 'M-Pesa', 'pending'),
    row(4, 5000, { offering: 5000 }, 'M-Pesa', 'rejected'),
  ]);
  assert.equal(s.count, 2); assert.equal(s.total, 17000);
  assert.deepEqual(s.byCat, { tithe: 10000, offering: 5000, other: 2000 });
  assert.deepEqual(s.byAccount, { 'M-Pesa': 15000, cash: 2000 });
  assert.deepEqual(s.byMonth, [['2026-11', 15000], ['2026-12', 2000]]);
});

test('csv escapes quotes/commas and neutralises spreadsheet formulas', () => {
  assert.equal(csvCell('a,b'), '"a,b"');
  assert.equal(csvCell('he said "hi"'), '"he said ""hi"""');
  assert.equal(csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell('+255'), "'+255");
  assert.equal(csvCell(null), '');
  const csv = toCsv([{ ...row(1, 15000, { tithe: 10000, offering: 5000 }, 'M-Pesa'), giver_name: '=cmd' }], { date: 'Tarehe', giver: 'Mtoaji', total: 'Jumla', account: 'Akaunti', reference: 'Namba', status: 'Hali', cats: { tithe: 'Zaka', offering: 'Sadaka', building: 'Majengo', sabbath: 'Shule', other: 'Nyingine' } });
  const [head, line] = csv.split('\n');
  assert.equal(head, 'Tarehe,Mtoaji,Zaka,Sadaka,Majengo,Shule,Nyingine,Jumla,Akaunti,Namba,Hali');
  assert.equal(line, "2026-11-15,'=cmd,10000,5000,,,,15000,M-Pesa,R1,confirmed");
});

test('periodRange boundaries', () => {
  const now = new Date(2026, 0, 15); // Januari 2026
  assert.equal(new Date(periodRange('last', now).from!).getMonth(), 11); // Desemba 2025
  assert.equal(new Date(periodRange('last', now).from!).getFullYear(), 2025);
  assert.equal(new Date(periodRange('month', now).to!).getMonth(), 1);
  assert.equal(new Date(periodRange('year', now).to!).getFullYear(), 2027);
  assert.deepEqual(periodRange('all', now), {});
});

test('summaryText lists totals', () => {
  const s = summarize([row(1, 15000, { tithe: 10000, offering: 5000 }, 'M-Pesa')]);
  const t = summaryText('Ripoti', s, (c) => c, { total: 'Jumla', count: 'Idadi', byAccount: 'Kwa akaunti', byMonth: 'Kwa mwezi' });
  assert.match(t, /tithe: TZS 10,000/); assert.match(t, /Jumla: TZS 15,000/); assert.match(t, /- M-Pesa: TZS 15,000/);
});

test('fetchAll reads every page', async () => {
  const data = Array.from({ length: 2500 }, (_, i) => i);
  const rows = await fetchAll<number>(async (a, b) => ({ data: data.slice(a, b + 1), error: null }), 1000);
  assert.equal(rows.length, 2500);
  await assert.rejects(fetchAll<number>(async () => ({ data: null, error: new Error('x') })));
});

const m = (id: number, at: string, sender = 'a') => ({ id, created_at: at, sender_id: sender, body: 'x' + id });

test('chat rows: day headers, grouping, mine flag', () => {
  const rows = buildRows([m(1, '2026-11-14T08:00:00', 'a'), m(2, '2026-11-14T08:01:00', 'a'), m(3, '2026-11-14T08:02:00', 'b'), m(4, '2026-11-15T07:00:00', 'b')], 'a');
  assert.deepEqual(rows.map((r) => r.type), ['day', 'msg', 'msg', 'msg', 'day', 'msg']);
  const msgs = rows.filter((r) => r.type === 'msg') as any[];
  assert.deepEqual(msgs.map((r) => r.first), [true, false, true, true]); // siku mpya inaanza kundi jipya
  assert.deepEqual(msgs.map((r) => r.mine), [true, true, false, false]);
});

test('mergeLatest keeps older, drops deleted, keeps just-sent, no duplicates', () => {
  const old = [m(1, '2026-11-14T08:00:00'), m(2, '2026-11-14T08:01:00'), m(3, '2026-11-14T08:02:00'), m(9, '2026-11-14T09:00:00')];
  const fresh = [m(3, '2026-11-14T08:02:00'), m(4, '2026-11-14T08:03:00')]; // 2 hayupo tena? ni wa zamani zaidi ya fresh -> unabaki; 9 ni mpya kuliko fresh -> unabaki
  assert.deepEqual(mergeLatest(old, fresh).map((x) => x.id), [1, 2, 3, 4, 9]);
  const fresh2 = [m(2, '2026-11-14T08:01:00'), m(4, '2026-11-14T08:03:00'), m(10, '2026-11-14T10:00:00')]; // 3 ulifutwa (ndani ya masafa), 9 uliofutwa pia
  assert.deepEqual(mergeLatest(old, fresh2).map((x) => x.id), [1, 2, 4, 10]);
  assert.deepEqual(mergeLatest(old, []), old);
});

test('prependOlder merges without duplicates', () => {
  assert.deepEqual(prependOlder([m(5, '2026-11-14T08:00:00')], [m(3, '2026-11-13T08:00:00'), m(4, '2026-11-13T09:00:00'), m(5, '2026-11-14T08:00:00')]).map((x) => x.id), [3, 4, 5]);
});

test('dayLabel today/yesterday/other', () => {
  const now = new Date(2026, 10, 15, 12);
  const L = { today: 'Leo', yesterday: 'Jana' };
  const f = () => 'tarehe';
  assert.equal(dayLabel(new Date(2026, 10, 15, 1).toISOString(), now, L, f), 'Leo');
  assert.equal(dayLabel(new Date(2026, 10, 14, 23).toISOString(), now, L, f), 'Jana');
  assert.equal(dayLabel(new Date(2026, 10, 1).toISOString(), now, L, f), 'tarehe');
});

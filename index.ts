import webpush from 'npm:web-push@3.6.7';

const url = Deno.env.get('SUPABASE_URL')!;
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const publicKey = Deno.env.get('VAPID_PUBLIC_KEY')!;
const privateKey = Deno.env.get('VAPID_PRIVATE_KEY')!;
const subject = Deno.env.get('VAPID_SUBJECT') || 'mailto:suporte@veltor.app';
if (publicKey && privateKey) webpush.setVapidDetails(subject, publicKey, privateKey);
const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' };
const brl = (n: number) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dateKey = (date: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
const addDays = (key: string, days: number) => { const d = new Date(`${key}T12:00:00-03:00`); d.setDate(d.getDate() + days); return dateKey(d); };

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  if (!serviceKey || req.headers.get('Authorization') !== `Bearer ${serviceKey}`) return new Response('Unauthorized', { status: 401 });
  if (!url || !publicKey || !privateKey) return Response.json({ error: 'Missing server configuration' }, { status: 500 });
  const today = dateKey(new Date()), tomorrow = addDays(today, 1);
  const [financeRes, subsRes] = await Promise.all([
    fetch(`${url}/rest/v1/finance_data?select=user_id,payload`, { headers }),
    fetch(`${url}/rest/v1/push_subscriptions?select=id,user_id,endpoint,subscription`, { headers }),
  ]);
  if (!financeRes.ok || !subsRes.ok) return Response.json({ error: 'Could not load finance data or subscriptions' }, { status: 500 });
  const financeRows = await financeRes.json(), subscriptions = await subsRes.json();
  const byUser = new Map<string, any[]>();
  for (const s of subscriptions) byUser.set(s.user_id, [...(byUser.get(s.user_id) || []), s]);
  let sent = 0, skipped = 0, removed = 0;
  for (const row of financeRows) {
    const userSubs = byUser.get(row.user_id) || []; if (!userSubs.length) continue;
    const p = row.payload || {};
    const reminders: { key: string; date: string; title: string; body: string }[] = [];
    for (const item of (p.schedule || [])) if (item.status === 'pending' && [today, tomorrow].includes(item.due_date)) reminders.push({ key: `schedule-${item.id}`, date: item.due_date, title: item.kind === 'income' ? 'Recebimento previsto' : 'Conta a vencer', body: `${item.name}: ${brl(item.amount)} · ${item.due_date === today ? 'vence hoje' : 'vence amanhã'}` });
    for (const item of (p.debts || [])) if (Number(item.remaining_amount) > 0 && item.due_date && [today, tomorrow].includes(item.due_date)) reminders.push({ key: `debt-${item.id}`, date: item.due_date, title: 'Dívida a vencer', body: `${item.name}: saldo ${brl(item.remaining_amount)} · ${item.due_date === today ? 'vence hoje' : 'vence amanhã'}` });
    for (const item of (p.loans || [])) { const balance = Math.max(0, Number(item.amount) * (1 + Number(item.rate || 0) / 100) - Number(item.paid_amount || 0)); if (balance > 0 && [today, tomorrow].includes(item.due_on)) reminders.push({ key: `loan-${item.id}`, date: item.due_on, title: item.direction === 'borrowed' ? 'Empréstimo a pagar' : 'Recebimento de empréstimo', body: `${item.borrower}: saldo ${brl(balance)} · ${item.due_on === today ? 'vence hoje' : 'vence amanhã'}` }); }
    for (const sale of (p.sales || [])) for (const part of (sale.installments || [])) if (Number(part.paid_amount || 0) < Number(part.amount || 0) && [today, tomorrow].includes(part.due_on)) reminders.push({ key: `sale-${sale.id}-${part.id}`, date: part.due_on, title: 'Parcela de venda a receber', body: `${sale.customer_name}: parcela ${part.number}, saldo ${brl(Number(part.amount) - Number(part.paid_amount || 0))} · ${part.due_on === today ? 'vence hoje' : 'vence amanhã'}` });
    for (const r of reminders) {
      const claim = await fetch(`${url}/rest/v1/push_notifications_sent`, { method: 'POST', headers: { ...headers, Prefer: 'return=minimal' }, body: JSON.stringify({ user_id: row.user_id, reminder_key: r.key, reminder_date: r.date }) });
      if (claim.status === 409) { skipped++; continue; } if (!claim.ok) { skipped++; continue; }
      const payload = JSON.stringify({ title: r.title, body: r.body, tag: `${r.key}-${r.date}`, url: '/' });
      for (const s of userSubs) try { await webpush.sendNotification(s.subscription, payload); sent++; } catch (e) { const status = (e as any)?.statusCode; if (status === 404 || status === 410) { await fetch(`${url}/rest/v1/push_subscriptions?id=eq.${s.id}`, { method: 'DELETE', headers }); removed++; } }
    }
  }
  return Response.json({ ok: true, date: today, sent, skipped, removed });
});

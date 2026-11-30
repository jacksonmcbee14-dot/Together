// Supabase Edge Function: daily Come, Follow Me reminders via Web Push.
// Runs every 5 minutes (pg_cron → pg_net). For each partner with reminders on:
//   • waits until their chosen local time (default 21:00),
//   • skips if the couple already studied today (local date),
//   • sends at most one reminder per local day, deep-linking to #/study.
// Env (set as function secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET, APP_URL.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const env = (k: string) => Deno.env.get(k) ?? '';
webpush.setVapidDetails(env('VAPID_SUBJECT') || 'mailto:together-app@example.com', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));

function localParts(tz: string, now = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, minutes: (Number(p.hour) % 24) * 60 + Number(p.minute) };
}

Deno.serve(async (req) => {
  if (req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return new Response('forbidden', { status: 403 });
  const url = new URL(req.url);
  const dry = url.searchParams.get('dry') === '1';
  const nowParam = url.searchParams.get('now'); // testing: pretend it's this ISO time
  const now = nowParam ? new Date(nowParam) : new Date();
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

  const { data: prefs, error } = await db.from('user_prefs').select('user_id, study_time, tz, push_sub, last_reminded, study_reminder').eq('study_reminder', true);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const results: unknown[] = [];
  for (const p of prefs ?? []) {
    const tz = p.tz || 'America/Denver';
    const { day, minutes } = localParts(tz, now);
    const [h, m] = String(p.study_time || '21:00').split(':').map(Number);
    const due = minutes >= h * 60 + m && minutes < h * 60 + m + 180; // within 3 hours after the chosen time
    if (!due) { results.push({ user: p.user_id, skip: 'not time' }); continue; }
    if (p.last_reminded === day) { results.push({ user: p.user_id, skip: 'already reminded' }); continue; }
    const { data: prof } = await db.from('profiles').select('couple_id').eq('id', p.user_id).maybeSingle();
    if (!prof?.couple_id) continue;
    const { data: studied } = await db.from('study_days').select('done_by').eq('couple_id', prof.couple_id).eq('day', day).maybeSingle();
    if (studied?.done_by) { results.push({ user: p.user_id, skip: 'already studied' }); if (!dry) await db.from('user_prefs').update({ last_reminded: day }).eq('user_id', p.user_id); continue; }
    if (!p.push_sub) { results.push({ user: p.user_id, skip: 'no subscription' }); continue; }
    if (dry) { results.push({ user: p.user_id, would: 'send' }); continue; }
    try {
      await webpush.sendNotification(p.push_sub, JSON.stringify({
        title: 'Come, Follow Me', body: 'Ready for tonight’s reading together?', url: `${env('APP_URL') || ''}#/study`, tag: `study-${day}`,
      }), { TTL: 60 * 60 * 3 });
      await db.from('user_prefs').update({ last_reminded: day }).eq('user_id', p.user_id);
      results.push({ user: p.user_id, sent: true });
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await db.from('user_prefs').update({ push_sub: null }).eq('user_id', p.user_id); // subscription expired
      results.push({ user: p.user_id, error: String(e), status });
    }
  }
  return Response.json({ ok: true, now: now.toISOString(), results });
});

// Study reminder settings (per partner). Uses Web Push, which iPhone supports for Home Screen apps (iOS 16.4+).
import { useState } from 'react';
import { useStore } from '../state/store';
import { DEFAULT_STUDY_TIME, VAPID_PUBLIC_KEY } from '../config';
import { ErrorText } from './ui';

const b64 = (s: string) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...raw].map((c) => c.charCodeAt(0))); };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => (navigator as unknown as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches;
const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const fmt = (t: string) => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };

export default function Reminders() {
  const s = useStore();
  const on = !!s.prefs?.study_reminder && !!s.prefs?.push_sub;
  const time = s.prefs?.study_time ?? DEFAULT_STUDY_TIME;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const needsInstall = isIOS() && !standalone();

  const enable = async () => {
    setErr(''); setBusy(true);
    try {
      if (!supported()) throw new Error('This browser can’t show reminders. On iPhone, add Together to your Home Screen first.');
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') throw new Error('Notifications are turned off for Together. You can allow them in iPhone Settings › Notifications › Together.');
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLIC_KEY) }));
      await s.patchPrefs({ study_reminder: true, study_time: time, push_sub: sub.toJSON(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Denver' });
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  const disable = () => s.patchPrefs({ study_reminder: false });

  return (
    <section className="card space-y-3" id="reminders">
      <p className="label">Come, Follow Me reminder</p>
      <p className="text-sm text-sub2">One gentle reminder at your time. It’s skipped on days you’ve already studied. Today’s checklist works either way.</p>
      <label className="flex items-center justify-between gap-3">
        <span className="font-semibold">Remind me at</span>
        <input type="time" className="input !w-auto" value={time} onChange={(e) => s.patchPrefs({ study_time: e.target.value || DEFAULT_STUDY_TIME })} />
      </label>
      {needsInstall ? (
        <div className="rounded-xl bg-ink/5 p-3 text-sm">
          <p className="font-semibold">First, add Together to your Home Screen</p>
          <p className="mt-1 text-sub2">iPhone only allows reminders from apps on the Home Screen. In Safari tap Share, then “Add to Home Screen”. Open Together from the new icon and come back here.</p>
        </div>
      ) : on ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm">On · {fmt(time)} each night</p>
          <button className="btn btn-ghost min-h-11" onClick={disable}>Turn off</button>
        </div>
      ) : (
        <button className="btn btn-pink w-full" disabled={busy} onClick={enable}>{busy ? 'One sec…' : `Turn on reminders at ${fmt(time)}`}</button>
      )}
      <ErrorText>{err}</ErrorText>
    </section>
  );
}

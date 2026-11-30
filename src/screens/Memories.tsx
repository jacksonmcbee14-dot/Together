// Memories: dates (with both partners' notes and a photo), notes, and photos.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../state/store';
import * as api from '../lib/api';
import type { Memory, Plan } from '../lib/api';
import { ErrorText, ScreenHeader } from '../components/ui';
import { CameraIcon, ChevronIcon, HeartIcon, StarIcon, TrashIcon } from '../components/Icons';
import { nav, prettyDay, useDraft } from '../lib/together';
import { today } from '../lib/time';
import { buzz } from '../lib/haptics';

/** Shrink a phone photo to ≤1600px JPEG before upload. */
export async function compress(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85));
  } catch { return file; }
}

export function usePhotoUrls(paths: (string | null)[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = paths.filter(Boolean).sort().join('|');
  useEffect(() => {
    const need = paths.filter((p): p is string => !!p && !urls[p]);
    if (!need.length) return;
    api.v3.photoUrls(need).then((u) => setUrls((x) => ({ ...x, ...u }))).catch(() => {});
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return urls;
}

export default function Memories({ sub }: { sub: string[] }) {
  if (sub[0]) return <MemoryDetail id={sub[0]} />;
  return <MemoryList />;
}

function MemoryList() {
  const s = useStore();
  const urls = usePhotoUrls(s.memories.map((m) => m.photo_path));
  const anniversaries = s.memories.filter(m => m.happened_on !== s.day && m.happened_on.slice(5) === s.day.slice(5));
  const groups = useMemo(() => {
    const g = new Map<string, Memory[]>();
    for (const m of s.memories) {
      const k = new Date(m.happened_on + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
      g.set(k, [...(g.get(k) ?? []), m]);
    }
    return [...g.entries()];
  }, [s.memories]);
  return (
    <div className="space-y-4">
      <ScreenHeader title="Memories" />
      {anniversaries.length > 0 && <section className="card space-y-2"><p className="label">On this day</p>{anniversaries.map(m => <button key={m.id} onClick={() => nav(`memories/${m.id}`)} className="btn btn-ghost w-full">{new Date(m.happened_on + "T12:00:00Z").getUTCFullYear()} · {m.title || "A moment together"}</button>)}</section> }
      {!s.memories.length && (
        <div className="card py-8 text-center">
          <StarIcon size={28} className="mx-auto text-orange" />
          <p className="mt-2 font-semibold">Your story starts here</p>
          <p className="mt-1 text-sm text-sub">Leave a note, add a photo, or save a date night. Use the + button.</p>
        </div>
      )}
      {groups.map(([month, items]) => (
        <div key={month} className="space-y-2">
          <p className="px-1 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}>{month}</p>
          {items.map((m) => {
            const notes = s.memoryNotes.filter((n) => n.memory_id === m.id);
            return (
              <button key={m.id} onClick={() => nav(`memories/${m.id}`)} className="card flex w-full gap-3 text-left">
                {m.photo_path && urls[m.photo_path] ? <img src={urls[m.photo_path]} alt="" loading="lazy" decoding="async" className="h-20 w-20 shrink-0 rounded-xl object-cover" /> : (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-pink/15 text-pink">{m.kind === 'note' ? <HeartIcon size={22} /> : m.kind === 'photo' ? <CameraIcon size={22} /> : <StarIcon size={22} />}</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-sub">{prettyDay(m.happened_on)} · {m.kind === 'note' ? `Note from ${s.nameOf(m.created_by)}` : m.kind === 'photo' ? `Photo from ${s.nameOf(m.created_by)}` : 'Date night'}</span>
                  {m.title && <span className="block truncate font-semibold">{m.title}</span>}
                  {notes.slice(0, 2).map((n) => <span key={n.user_id} className="line-clamp-2 block text-sm text-sub2">“{n.body}” <span className="text-sub">— {s.nameOf(n.user_id)}</span></span>)}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function MemoryDetail({ id }: { id: string }) {
  const s = useStore();
  const m = s.memories.find((x) => x.id === id);
  const urls = usePhotoUrls([m?.photo_path ?? null]);
  const notes = s.memoryNotes.filter((n) => n.memory_id === id);
  const mine = notes.find((n) => n.user_id === s.uid);
  const [text, setText, clear] = useDraft(`memnote:${id}`, mine?.body ?? '');
  const [saved, setSaved] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { if (mine && !text) setText(mine.body); }, [mine?.body]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <div><button onClick={() => nav('memories')} className="-ml-2 flex min-h-11 items-center gap-1 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}><ChevronIcon size={18} /> Memories</button></div>;
  const save = async () => {
    if (!s.uid || !s.coupleId || !text.trim()) return;
    try { await api.v3.setMemoryNote({ memory_id: id, couple_id: s.coupleId, user_id: s.uid, body: text.trim() }); await s.reloaders?.memory_notes(); clear(); setSaved('Saved'); buzz(12); }
    catch (e) { setErr(String(e)); }
  };
  const remove = async () => { if (confirm('Delete this memory?')) { await api.v3.deleteMemory(id); await s.reloaders?.memories(); nav('memories'); } };
  return (
    <div className="space-y-4">
      <button onClick={() => nav('memories')} className="-ml-2 flex min-h-11 items-center gap-1 text-sm font-semibold" style={{ color: 'var(--t-bg-sub)' }}><ChevronIcon size={18} /> Memories</button>
      <div className="card space-y-3">
        <p className="text-xs text-sub">{prettyDay(m.happened_on)}</p>
        {m.title && <h1 className="display text-[30px] leading-tight">{m.title}</h1>}
        {m.photo_path && (urls[m.photo_path] ? <img src={urls[m.photo_path]} alt="" className="w-full rounded-xl" /> : <div className="aspect-[4/3] animate-pulse rounded-xl bg-ink/10" />)}
        {notes.filter((n) => n.user_id !== s.uid).map((n) => (
          <div key={n.user_id} className="rounded-xl bg-ink/5 p-3"><p className="text-xs font-semibold text-sub">{s.nameOf(n.user_id)}</p><p className="whitespace-pre-wrap">{n.body}</p></div>
        ))}
        <div>
          <p className="text-xs font-semibold text-sub">{mine ? 'Your line' : 'Add your line'}</p>
          <textarea className="input mt-1 min-h-20" value={text} onChange={(e) => { setText(e.target.value); setSaved(''); }} placeholder="What do you want to remember?" />
          <ErrorText>{err}</ErrorText>
          <button className="btn btn-pink mt-2 w-full" disabled={!text.trim() || text.trim() === mine?.body} onClick={save}>{saved || 'Save'}</button>
        </div>
      </div>
      {m.created_by === s.uid && <button className="flex min-h-11 w-full items-center justify-center gap-2 text-sm" style={{ color: 'var(--t-bg-sub)' }} onClick={remove}><TrashIcon size={14} /> Delete</button>}
    </div>
  );
}

/** Save a date as a memory (from a plan), a note, or a photo. */
export function MemoryForm({ plan, defaultTitle, kind = 'date', onDone }: { plan?: Plan; defaultTitle?: string; kind?: Memory['kind']; onDone: (id: string) => void }) {
  const s = useStore();
  const [title, setTitle] = useState(defaultTitle ?? '');
  const [line, setLine, clear] = useDraft(`memform:${plan?.id ?? kind}`, '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const pick = (f: File | null) => { setFile(f); setPreview(f ? URL.createObjectURL(f) : ''); };
  const canSave = kind === 'note' ? !!line.trim() : kind === 'photo' ? !!file : true;
  const save = async () => {
    if (!s.coupleId || !s.uid) return;
    setBusy(true); setErr('');
    try {
      let photo: string | null = null;
      if (file) photo = await api.v3.uploadPhoto(s.coupleId, await compress(file), 'jpg');
      const m = await api.v3.addMemory({ couple_id: s.coupleId, kind, plan_id: plan?.id ?? null, title: kind === 'date' ? title.trim() || null : null, photo_path: photo, created_by: s.uid, happened_on: plan?.at ? new Date(plan.at).toISOString().slice(0, 10) : today() });
      if (line.trim()) await api.v3.setMemoryNote({ memory_id: m.id, couple_id: s.coupleId, user_id: s.uid, body: line.trim() });
      if (plan) await api.v3.updatePlan(plan.id, { status: 'done', memory_id: m.id });
      await Promise.all([s.reloaders?.memories(), s.reloaders?.memory_notes(), plan ? s.reloaders?.plans() : null]);
      clear(); buzz([15, 30, 15]); onDone(m.id);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-3">
      {kind === 'date' && <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name the night" />}
      {kind !== 'note' && (
        <>
          <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
          {preview ? <img src={preview} alt="" className="max-h-64 w-full rounded-xl object-cover" onClick={() => input.current?.click()} /> : (
            <button className="btn btn-ghost min-h-20 w-full" onClick={() => input.current?.click()}><CameraIcon size={20} /> {kind === 'photo' ? 'Choose a photo' : 'Add a photo (optional)'}</button>
          )}
        </>
      )}
      <textarea className="input min-h-20" value={line} onChange={(e) => setLine(e.target.value)} placeholder={kind === 'note' ? `Say something to ${s.partnerName}…` : kind === 'photo' ? 'Caption (optional)' : 'A line about the night (optional)'} />
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-pink w-full" disabled={busy || !canSave} onClick={save}>{busy ? 'Saving…' : kind === 'note' ? 'Leave the note' : 'Save'}</button>
    </div>
  );
}

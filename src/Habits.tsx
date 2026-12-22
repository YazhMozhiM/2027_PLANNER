import { Check, GlassWater, Trash2 } from 'lucide-react'
import { all, due, edit, day, isDone, uid, useStore } from './data'
type S = ReturnType<typeof useStore>
export default function Habits({ s, date }: { s: S; date: string }) {
  const { data, update } = s, x = day(data, date), list = due(data, date), target = x.target ?? data.target
  const water = (n: number) => update(d => { const e = edit(d, date); e.water = n; e.target = target })
  if (!list.length) return <p className="card">No habits are scheduled for this day. Add or reschedule one in Settings.</p>
  return <div className="grid gap-3 sm:grid-cols-2">{list.map(h => {
    const ok = isDone(data, date, h)
    return <div key={h.id} className={`card !p-4 transition-colors ${ok ? '!bg-pink' : ''} ${h.water ? 'sm:col-span-2' : ''}`}>
      {h.water ? <>
        <h3 className="text-lg">{h.name} {ok && '✨'}</h3>
        <p className="text-sm">{x.water} of {target} servings, {x.water * data.serving} ml</p>
        <div className="flex flex-wrap gap-2 my-2">{Array.from({ length: Math.max(target, x.water) }, (_, i) =>
          <button key={i} aria-label={`Glass ${i + 1}`} aria-pressed={i < x.water} onClick={() => water(i + 1 === x.water ? i : i + 1)} className={`p-2 rounded-2xl cursor-pointer transition-transform active:scale-90 ${i < x.water ? 'bg-berry text-snow' : 'bg-blush text-rose2'}`}><GlassWater size={28} fill={i < x.water ? '#E9B8C7' : 'none'} /></button>)}</div>
        <button className="soft mr-2" onClick={() => water(x.water + 1)}>Add a glass</button><button className="soft" onClick={() => water(0)}>Reset day</button>
      </> : <button role="checkbox" aria-checked={ok} onClick={() => update(d => { edit(d, date).done[h.id] = !ok })} className="flex w-full items-center gap-3 text-left cursor-pointer">
        <span className={`grid size-9 shrink-0 place-items-center rounded-full border-2 border-wine ${ok ? 'bg-wine text-snow' : ''}`}>{ok && <Check size={20} />}</span>
        <h3 className="text-lg">{h.name}</h3></button>}
      <input aria-label={`Note for ${h.name}`} className="mt-3 w-full text-sm" placeholder={h.detail ?? 'Note'} value={x.notes[h.id] ?? ''} onChange={e => update(d => { edit(d, date).notes[h.id] = e.target.value })} />
    </div>
  })}</div>
}
export function HabitSettings({ s, today }: { s: S; today: string }) {
  const { data, update } = s
  return <div className="card space-y-4"><h2 className="text-2xl">Habits and schedules</h2>
    {data.habits.filter(h => !h.until).map(h => <div key={h.id} className="border-b border-pink pb-3">
      <div className="flex gap-2"><input aria-label="Habit name" className="flex-1" value={h.name} onChange={e => update(d => { d.habits.find(a => a.id === h.id)!.name = e.target.value })} />
        <button aria-label={`Remove ${h.name}`} className="soft" onClick={() => confirm(`Remove ${h.name}? Past records stay.`) && update(d => { d.habits.find(a => a.id === h.id)!.until = today })}><Trash2 size={18} /></button></div>
      <div className="flex gap-1 mt-2">{all.map(n => <button key={n} aria-pressed={h.days.includes(n)} onClick={() => update(d => { const a = d.habits.find(a => a.id === h.id)!; a.days = a.days.includes(n) ? a.days.filter(v => v !== n) : [...a.days, n] })} className={`flex-1 rounded-lg py-1 text-xs cursor-pointer ${h.days.includes(n) ? 'bg-wine text-snow' : 'bg-blush'}`}>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][n]}</button>)}</div>
    </div>)}
    <button className="btn" onClick={() => update(d => { d.habits.push({ id: uid(), name: 'New habit', days: all, from: today }) })}>Add habit</button>
    <div className="flex flex-wrap gap-4">{([['target', 'Daily glasses'], ['serving', 'Serving size (ml)']] as const).map(([k, l]) => <label key={k} className="grid text-sm font-bold">{l}<input type="number" min={1} value={data[k]} onChange={e => +e.target.value >= 1 && update(d => { d[k] = Math.min(Math.round(+e.target.value), k === 'target' ? 30 : 2000) })} /></label>)}</div>
  </div>
}

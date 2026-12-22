import { useEffect, useState } from 'react'
import { CalendarDays, Home, ListTodo, Settings } from 'lucide-react'
import Sky from './Sky'
import Habits, { HabitSettings } from './Habits'
import Tasks from './Tasks'
import { day, edit, key, parse, score, streak, useStore, valid } from './data'
const tabs = [['Today', Home], ['Calendar', CalendarDays], ['Tasks', ListTodo], ['Settings', Settings]] as const
const lines = ['Small steps still climb mountains.', 'Show up gently, and show up again.', 'One done habit is a good start.', 'Today is a fresh page.', 'Progress is built on ordinary days.']
export default function App() {
  const s = useStore(), [now, setNow] = useState(new Date()), [tab, setTab] = useState('Today'), [picked, pick] = useState<string | null>(null), [month, setMonth] = useState<number | null>(null)
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])
  const today = key(now), date = picked ?? today, h = now.getHours(), sc = score(s.data, date)
  const elapsed = now.getFullYear() < 2027 ? 0 : now.getFullYear() > 2027 ? 365 : Math.round((+parse(today) - +parse('2027-01-01')) / 864e5) + 1
  const go = (t: string) => { setTab(t); if (t === 'Today') pick(null) }
  const exportData = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(s.data)], { type: 'application/json' })); a.download = `journey-backup-${today}.json`; a.click() }
  const importData = async (f?: File) => { if (!f) return; try { const d = JSON.parse(await f.text()); if (!valid(d)) throw 0; if (confirm('Replace everything on this device with this backup?')) s.restore(d) } catch { alert('That file is not a valid journey backup. Nothing was changed.') } }
  return <div className="min-h-screen pb-28 md:pb-8 md:pl-52">
    <Sky hour={h} />
    <nav className="fixed z-10 bottom-0 inset-x-0 flex bg-snow/95 p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] md:top-0 md:right-auto md:w-52 md:flex-col md:gap-2 md:p-4">
      <p className="hidden md:block font-display text-2xl mb-4">My 2027</p>
      {tabs.map(([t, I]) => <button key={t} onClick={() => go(t)} aria-current={t === tab ? 'page' : undefined} className={`flex flex-1 flex-col items-center gap-1 rounded-2xl p-2 text-xs font-bold cursor-pointer md:flex-none md:flex-row md:text-base ${t === tab ? 'bg-wine text-snow' : ''}`}><I size={20} />{t}</button>)}
    </nav>
    <main className="mx-auto max-w-5xl space-y-4 p-4">
      {s.error && <p role="alert" className="card !bg-wine text-snow">{s.error}</p>}
      {tab === 'Today' && <>
        <header className="card flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-3xl">{h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, Yazh</h1>
            <p>{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, {now.toLocaleTimeString()}</p>
            <p className="italic mt-1">{lines[now.getDate() % lines.length]}</p></div>
          <div className="grid size-32 place-items-center rounded-full" style={{ background: `conic-gradient(#641E35 ${sc.pct}%, #F5DDE5 0)` }}><div className="grid size-24 place-items-center rounded-full bg-snow font-display text-3xl">{sc.pct}%</div></div>
        </header>
        <div className="grid grid-cols-3 gap-3 text-center">{[[`${sc.done}/${sc.total}`, 'habits done'], [streak(s.data, today), 'day streak'], [`${elapsed}/365`, elapsed ? 'days of 2027' : '2027 starts soon']].map(([v, l]) => <div key={l} className="card !p-3"><b className="font-display text-2xl">{v}</b><p className="text-xs">{l}</p></div>)}</div>
        <progress className="w-full h-2 accent-[#641E35]" aria-label="2027 progress" value={elapsed} max={365} />
        {date !== today && <p className="card">Viewing {parse(date).toDateString()}. <button className="soft" onClick={() => pick(null)}>Back to today</button></p>}
        <Habits key={date} s={s} date={date} />
        <textarea className="w-full" aria-label="Note for this date" placeholder="A note about this day" value={day(s.data, date).note} onChange={e => s.update(d => { edit(d, date).note = e.target.value })} />
      </>}
      {tab === 'Calendar' && <>
        <div className="card flex flex-wrap items-center gap-2"><h1 className="text-2xl mr-auto">2027</h1>
          <select aria-label="Month" value={month ?? -1} onChange={e => setMonth(+e.target.value < 0 ? null : +e.target.value)}><option value={-1}>Whole year</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{new Date(2027, i).toLocaleString(undefined, { month: 'long' })}</option>)}</select>
          <p className="w-full text-sm">Dark: all done. Pink: partly done. Pale: untracked.</p></div>
        <div className={`grid gap-3 ${month === null ? 'sm:grid-cols-2 lg:grid-cols-3' : ''}`}>{Array.from({ length: 12 }, (_, m) => m).filter(m => month === null || m === month).map(m => <div key={m} className="card !p-3">
          <h2 className="text-xl mb-2">{new Date(2027, m).toLocaleString(undefined, { month: 'long' })}</h2>
          <div className="grid grid-cols-7 gap-1 text-center text-sm">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
            {Array.from({ length: (new Date(2027, m, 1).getDay() + 6) % 7 }, (_, i) => <span key={'b' + i} />)}
            {Array.from({ length: new Date(2027, m + 1, 0).getDate() }, (_, i) => { const k = key(new Date(2027, m, i + 1)), c = score(s.data, k), tasks = s.data.tasks.some(t => t.due === k)
              return <button key={k} aria-label={`${k}, ${c.pct}% done`} onClick={() => { pick(k); setTab('Today') }} className={`aspect-square rounded-lg cursor-pointer ${c.total && c.done === c.total ? 'bg-wine text-snow' : c.done ? 'bg-pink' : 'bg-blush/60'} ${k === today ? 'ring-2 ring-berry' : ''}`}>{i + 1}{(tasks || s.data.days[k]?.note) && '•'}</button> })}
          </div></div>)}</div>
      </>}
      {tab === 'Tasks' && <Tasks key={date} s={s} date={date} today={today} />}
      {tab === 'Settings' && <><HabitSettings s={s} today={today} />
        <div className="card space-y-3"><h2 className="text-2xl">Backup</h2><p className="text-sm">Your data stays in this browser. Export often, and import on another device to move it.</p>
          <button className="btn" onClick={exportData}>Export backup</button><label className="grid text-sm font-bold">Import backup<input type="file" accept=".json" onChange={e => { importData(e.target.files?.[0]); e.target.value = '' }} /></label></div></>}
    </main></div>
}

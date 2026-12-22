import { useState } from 'react'
import { Task, uid, useStore } from './data'
const cats = ['Academics', 'Coding', 'Career', 'Personal', 'Health', 'Other']
export default function Tasks({ s, date, today }: { s: ReturnType<typeof useStore>; date: string; today: string }) {
  const blank = (): Task => ({ id: '', title: '', due: date, pri: 'Medium', cat: 'Personal', notes: '', done: false })
  const [f, set] = useState(blank), [tab, setTab] = useState(date === today ? 'Today' : 'All')
  const tests: Record<string, (t: Task) => boolean> = { Today: t => !t.done && t.due === today, Upcoming: t => !t.done && t.due > today, Overdue: t => !t.done && t.due < today, Completed: t => t.done, All: () => true }
  const list = s.data.tasks.filter(tests[tab]).sort((a, b) => a.due.localeCompare(b.due))
  const save = () => { if (!f.title.trim() || !f.due) return; s.update(d => { const i = d.tasks.findIndex(t => t.id === f.id); if (i < 0) d.tasks.push({ ...f, id: uid() }); else d.tasks[i] = f }); if (!tests[tab](f)) setTab('All'); set(blank()) }
  return <div className="space-y-3">
    <div className="card grid gap-2 sm:grid-cols-3">
      <input className="sm:col-span-3" aria-label="Task title" placeholder="What needs doing?" value={f.title} onChange={e => set({ ...f, title: e.target.value })} onKeyDown={e => e.key === 'Enter' && save()} />
      <input type="date" aria-label="Due date" value={f.due} onChange={e => set({ ...f, due: e.target.value })} />
      <select aria-label="Priority" value={f.pri} onChange={e => set({ ...f, pri: e.target.value as Task['pri'] })}>{['High', 'Medium', 'Low'].map(v => <option key={v}>{v}</option>)}</select>
      <select aria-label="Category" value={f.cat} onChange={e => set({ ...f, cat: e.target.value })}>{cats.map(v => <option key={v}>{v}</option>)}</select>
      <textarea className="sm:col-span-3" aria-label="Notes" placeholder="Notes" value={f.notes} onChange={e => set({ ...f, notes: e.target.value })} />
      <button className="btn" onClick={save}>{f.id ? 'Save task' : 'Add task'}</button>{f.id && <button className="soft" onClick={() => set(blank())}>Cancel</button>}
    </div>
    <div className="card"><div className="flex flex-wrap gap-2 mb-3">{Object.keys(tests).map(t => <button key={t} className={t === tab ? 'btn' : 'soft'} onClick={() => setTab(t)}>{t}</button>)}</div>
      {!list.length && <p>No tasks in this list.</p>}
      {list.map(t => <div key={t.id} className="flex gap-3 border-t border-pink py-3 items-start">
        <input type="checkbox" className="mt-1 size-5 accent-[#641E35]" aria-label={`Complete ${t.title}`} checked={t.done} onChange={() => s.update(d => { const a = d.tasks.find(a => a.id === t.id)!; a.done = !a.done })} />
        <div className="flex-1 min-w-0 break-words"><b className={t.done ? 'line-through' : ''}>{t.title}</b><p className="text-sm">{t.pri} priority, {t.cat}, due {t.due}</p><p className="text-sm">{t.notes}</p></div>
        <button className="soft" onClick={() => set(t)}>Edit</button><button className="soft" onClick={() => confirm('Delete this task?') && s.update(d => { d.tasks = d.tasks.filter(a => a.id !== t.id) })}>Delete</button>
      </div>)}
    </div></div>
}

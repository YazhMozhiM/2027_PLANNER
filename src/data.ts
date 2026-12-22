import { useEffect, useState } from 'react'
export type Habit = { id: string; name: string; days: number[]; detail?: string; from: string; until?: string; water?: boolean }
export type Day = { done: Record<string, boolean>; notes: Record<string, string>; water: number; target?: number; note: string }
export type Task = { id: string; title: string; due: string; pri: 'High' | 'Medium' | 'Low'; cat: string; notes: string; done: boolean }
export type Data = { v: 1; habits: Habit[]; days: Record<string, Day>; tasks: Task[]; target: number; serving: number }
export const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const uid = () => Math.random().toString(36).slice(2, 10)
export const all = [0, 1, 2, 3, 4, 5, 6]
const seed: [string, string?][] = [['LinkedIn post'], ['GitHub activity'], ['LeetCode practice', 'Problems solved'], ['Water intake'], ['Workout', 'Activity'], ['Hair care'], ['Morning skincare'], ['Night skincare'], ['Japanese lesson', 'Lesson or minutes'], ['Important priorities done']]
const fresh = (): Data => ({ v: 1, days: {}, tasks: [], target: 8, serving: 250, habits: seed.map(([name, detail], i) => ({ id: 'h' + i, name, detail, days: all, from: '2000-01-01', water: i === 3 })) })
export const valid = (d: any): d is Data => d?.v === 1 && Array.isArray(d.habits) && Array.isArray(d.tasks) && d.habits.every((h: any) => h?.id && Array.isArray(h.days)) && typeof d.days === 'object' && d.days !== null
const K = 'journey2027'
let broken = false
const load = (): Data => { try { const s = localStorage.getItem(K); if (!s) return fresh(); const d = JSON.parse(s); if (valid(d)) return d; broken = true } catch { broken = true } return fresh() }
export function useStore() {
  const [data, set] = useState(load)
  const [error, setError] = useState('')
  useEffect(() => {
    if (broken) return setError('Saved data could not be read, so nothing is being overwritten. Import a backup in Settings.')
    try { localStorage.setItem(K, JSON.stringify(data)); setError('') } catch { setError('Changes are not being saved. Free up browser storage and export a backup now.') }
  }, [data])
  const update = (f: (d: Data) => void) => set(o => { const n = structuredClone(o); f(n); return n })
  return { data, update, error, restore: (d: Data) => { broken = false; set(d) } }
}
export const day = (d: Data, k: string): Day => d.days[k] ?? { done: {}, notes: {}, water: 0, note: '' }
export const edit = (d: Data, k: string) => (d.days[k] ??= day(d, k))
export const due = (d: Data, k: string) => d.habits.filter(h => h.days.includes(parse(k).getDay()) && h.from <= k && (!h.until || k < h.until))
export const isDone = (d: Data, k: string, h: Habit) => { const x = day(d, k); return h.water ? x.water >= (x.target ?? d.target) : !!x.done[h.id] }
export const score = (d: Data, k: string) => { const l = due(d, k); const done = l.filter(h => isDone(d, k, h)).length; return { done, total: l.length, pct: l.length ? Math.round(done / l.length * 100) : 0 } }
export function streak(d: Data, today: string) {
  const first = Object.keys(d.days).sort()[0]; if (!first) return 0
  let n = 0; const c = parse(today)
  for (let k = today; k >= first; c.setDate(c.getDate() - 1), k = key(c)) {
    const s = score(d, k); if (!s.total) continue
    if (s.done === s.total) n++; else if (k !== today) break
  }
  return n
}

import { useEffect, useRef, useState } from 'react'
import { createCity, type GameEvent } from './game'
import { CityAudio } from './audio'

const missions = [
  ['First Shift', 'Drive to the glowing garage marker.'],
  ['Market Run', 'Find the supply crate by the market.'],
  ['Hill Signal', 'Deliver the signal at the north lookout.'],
]

export default function App() {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('metro-trails-progress') ?? '{"cash":0,"mission":0}') as { cash: number; mission: number } } catch { return { cash: 0, mission: 0 } } })()
  const canvas = useRef<HTMLCanvasElement>(null); const game = useRef<ReturnType<typeof createCity> | null>(null); const audio = useRef(new CityAudio()); const [started, setStarted] = useState(false); const [muted, setMuted] = useState(false); const [cash, setCash] = useState(saved.cash); const [mission, setMission] = useState(saved.mission); const [notice, setNotice] = useState('')
  useEffect(() => { if (!canvas.current) return; game.current = createCity(canvas.current, (event: GameEvent) => { setCash((value) => value + (event.amount ?? 0)); if (event.type === 'mission') setMission((value) => Math.min(value + 1, missions.length)); if (event.type === 'discovery') setNotice(`Discovery found: ${event.detail}`); if (event.type === 'mode') setNotice(event.detail ?? '') }, saved.mission); return () => game.current?.stop() }, [])
  useEffect(() => { localStorage.setItem('metro-trails-progress', JSON.stringify({ cash, mission })) }, [cash, mission])
  const begin = () => { audio.current.start(); game.current?.start(); setStarted(true) }; const active = missions[mission]
  return <main className="relative h-dvh w-dvw overflow-hidden bg-slate-950"><canvas ref={canvas} className="h-full w-full" />
    <div className="pointer-events-none absolute inset-0 p-5 text-white sm:p-8"><header className="flex items-start justify-between"><div><p className="text-[10px] font-bold tracking-[.24em] text-amber-300">OPEN CITY EXPERIENCE</p><h1 className="font-display text-4xl leading-none tracking-[.06em] sm:text-5xl">METRO TRAILS</h1></div><div className="flex items-center gap-3"><button onClick={() => { const next = !muted; setMuted(next); audio.current.setMuted(next) }} className="pointer-events-auto border border-white/25 bg-slate-950/70 px-2 py-1 text-[10px] font-bold tracking-widest">{muted ? 'SOUND OFF' : 'SOUND ON'}</button><p className="font-display text-4xl text-emerald-300">$ {cash}</p></div></header>
      <section className="absolute bottom-6 left-5 max-w-sm border-l-4 border-amber-300 bg-slate-950/80 p-5 shadow-2xl backdrop-blur sm:bottom-8 sm:left-8"><p className="text-[10px] font-bold tracking-[.2em] text-amber-300">ACTIVE MISSION</p><h2 className="mt-1 font-display text-3xl tracking-wide">{active?.[0] ?? 'City Legend'}</h2><p className="mt-1 text-sm leading-6 text-slate-300">{notice || active?.[1] || 'All missions completed. Explore the city for discoveries.'}</p><div className="mt-4 h-1 w-full bg-slate-700"><div className="h-full bg-amber-300 transition-all" style={{ width: `${mission / missions.length * 100}%` }} /></div></section>
      <p className="absolute bottom-7 right-5 hidden bg-slate-950/75 px-3 py-2 text-xs text-slate-200 backdrop-blur sm:block"><b className="text-amber-300">MOVE</b> WASD / arrows &nbsp; <b className="text-amber-300">RUN</b> Shift &nbsp; <b className="text-amber-300">JUMP / BRAKE</b> Space &nbsp; <b className="text-amber-300">EXIT / ENTER</b> E</p></div>
    {!started && <div className="absolute inset-0 grid place-items-center bg-slate-950/65 p-5"><section className="w-full max-w-lg border border-white/20 bg-slate-950/90 p-8 text-center shadow-2xl backdrop-blur sm:p-12"><p className="text-xs font-bold tracking-[.25em] text-amber-300">WELCOME TO</p><h2 className="mt-1 font-display text-6xl tracking-wide text-amber-300 sm:text-8xl">METRO TRAILS</h2><p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-slate-300">A living 3D city with solid buildings, traffic, a moving crowd, day-to-night lighting, missions, and a car you can leave on foot.</p><button onClick={begin} className="mt-7 bg-amber-300 px-7 py-3 text-sm font-bold tracking-[.12em] text-slate-950 transition hover:bg-amber-200">ENTER THE CITY</button><p className="mt-5 text-xs text-slate-400">Walk with WASD, run with Shift, jump with Space, and press E to leave or enter the car.</p></section></div>}
  </main>
}

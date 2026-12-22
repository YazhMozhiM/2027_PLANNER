const scenes = [
  { from: 5, sky: ['#F5DDE5', '#FFF9F8'], hills: ['#E9B8C7', '#C98FA3', '#9d6377'], sun: '#fff3d6', y: 190 },
  { from: 11, sky: ['#b9d7ee', '#FFF9F8'], hills: ['#d9c3d1', '#b08a9f', '#7d5670'], sun: '#fffbe8', y: 90 },
  { from: 16, sky: ['#843B54', '#E9B8C7'], hills: ['#a85d77', '#843B54', '#4d1729'], sun: '#ffd1bd', y: 260 },
  { from: 19, sky: ['#1f0b1c', '#641E35'], hills: ['#59283f', '#3d1630', '#230a1a'], sun: '#FFF9F8', y: 110 },
]
export default function Sky({ hour }: { hour: number }) {
  const now = hour >= 19 || hour < 5 ? 3 : hour >= 16 ? 2 : hour >= 11 ? 1 : 0
  return <>{scenes.map((s, i) => <svg key={i} aria-hidden className="sky" style={{ opacity: i === now ? 1 : 0 }} width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice">
    <defs><linearGradient id={'g' + i} x1="0" y1="0" x2="0" y2="1"><stop stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient></defs>
    <rect width="1200" height="800" fill={`url(#g${i})`} />
    {i === 3 && Array.from({ length: 60 }, (_, n) => <circle key={n} cx={(n * 197) % 1200} cy={(n * 89) % 420} r={n % 3 ? 1 : 2} fill="#FFF9F8" />)}
    <circle cx="760" cy={s.y} r="46" fill={s.sun} />
    <path fill={s.hills[0]} d="M0 540 180 360 330 500 540 300 760 520 930 370 1200 540V800H0Z" />
    <ellipse cx="500" cy="560" rx="700" ry="45" fill="#FFF9F8" opacity=".25" />
    <path fill={s.hills[1]} d="M0 640 260 450 470 620 720 440 960 640 1100 520 1200 600V800H0Z" />
    <path fill={s.hills[2]} d="M0 700 150 620 400 730 640 610 880 740 1200 650V800H0Z" />
  </svg>)}</>
}

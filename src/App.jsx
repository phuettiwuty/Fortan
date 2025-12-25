import React, { useEffect, useMemo, useRef, useState } from 'react'

const CONFIG = {

  // นับเวลาตั้งแต่วันแรก (19/09/2020 เวลาไทย)
  startDate: '2020-09-19T00:00:00+07:00',

  songSrc: "https://corporate-copper-yprbcieyyh-4c30knj7p1.edgeone.dev/Bongo%20Cat%20-%20Last%20Christmas%20(Cover%20Version)%20_.mp3",

  // ข้อความในจดหมาย (แก้ได้ตามใจ)
  letterTitle: 'Merry Christmas',
  letterBody: `ปิ้วๆ มีความสุขในทุกๆวันนะคับโผมคิดถึงนะงับตาแป๋ว`,
}

/* ===== time: count up since startDate ===== */
function formatDuration(ms) {
  const total = Math.max(0, ms)
  const s = Math.floor(total / 1000)
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  return { days, hours: pad(hours), mins: pad(mins), secs: pad(secs) }
}
function useCountUp(startISO) {
  const start = useMemo(() => new Date(startISO).getTime(), [startISO])
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return formatDuration(now - start)
}

/* ===== pretty ASCII tree with twinkle ===== */
function makeOrnamentsLine(line, seed = 0) {
  const ornaments = ['o', '+', '@']
  const chars = line.split('')
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] !== '*') continue
    const r = (Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1
    const rr = Math.abs(r)
    if (rr < 0.18) {
      const pick = Math.floor(Math.abs(Math.sin(i * 9.1 + seed)) * ornaments.length) % ornaments.length
      chars[i] = ornaments[pick]
    }
  }
  return chars.join('')
}
function buildPrettyTree({ levels = 13 } = {}) {
  const width = 2 * levels + 9
  const center = Math.floor(width / 2)
  const line = (s) => s.padStart(center + Math.ceil(s.length / 2), ' ').padEnd(width, ' ')
  const lines = []
  lines.push(line('⭐'))
  lines.push(line('🎀'))
  lines.push('')
  for (let i = 0; i < levels; i++) {
    const stars = 2 * i + 1
    const spaces = levels - i + 3
    lines.push(' '.repeat(spaces) + '*'.repeat(stars))
  }
  const trunkW = 5
  const trunkH = 3
  const trunkPad = Math.floor((lines[lines.length - 1].length - trunkW) / 2)
  for (let t = 0; t < trunkH; t++) lines.push(' '.repeat(trunkPad) + '|'.repeat(trunkW))
  lines.push(' '.repeat(trunkPad - 2) + '╭───────╮')
  lines.push(' '.repeat(trunkPad - 2) + '│  🟫🟫  │')
  lines.push(' '.repeat(trunkPad - 2) + '╰───────╯')
  return lines
}
function useTypeLines(lines, speed = 70, startTyping = true) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    setShown(0)
    if (!startTyping) return
    const id = setInterval(() => {
      setShown((s) => {
        if (s >= lines.length) {
          clearInterval(id)
          return s
        }
        return s + 1
      })
    }, speed)
    return () => clearInterval(id)
  }, [lines, speed, startTyping])
  return lines.slice(0, shown)
}

/* ===== Phone frame like story UI ===== */
function PhoneFrame({ children }) {
  return (
    <div className="wrap">
      <div className="phone">
        <div className="phoneTop">
          <div className="dot" />
          <div className="speaker" />
          <div className="dot" />
        </div>
        <div className="screen">{children}</div>
      </div>
    </div>
  )
}

function PrimaryButton({ onClick, children }) {
  return (
    <button className="btn primary" onClick={onClick}>
      {children}
    </button>
  )
}
function GhostButton({ onClick, children }) {
  return (
    <button className="btn ghost" onClick={onClick}>
      {children}
    </button>
  )
}

/* ===== Screen 1: Minimal envelope (ตามรูปที่ส่ง) + พื้นหลังชมพูอ่อน ===== */
function EnvelopeScreen({ onOpen, audioRef, setPlaying}) {
  const [opened, setOpened] = useState(false)

  const handle = () => {
  // 🔊 เล่นเพลงก่อนเปลี่ยน state / ก่อน animation
  const a = audioRef.current
  if (a) {
    a.muted = false
    a.volume = 1
    a.currentTime = 0
    a.play().catch((err) => {
      console.log('play blocked:', err)
    })
    setPlaying(true)
  } else {
    console.log('audioRef is null')
  }

  // ค่อยทำแอนิเมชันเปิดซอง
  setOpened(true)
  setTimeout(() => onOpen?.(), 850)
}

  return (
    <div className="s">
      <div className="head">
        <div className="h1">Merry Christmas 🎄</div>
        <div className="h2">กดจดหมายงับเค้าทำแล้วไม่ขึ้ันอะ</div>
      </div>

      <div className={opened ? 'envLine opened' : 'envLine'} aria-label="envelope">

        {/* กระดาษจดหมาย */}
        <div className="letterSheet">
          <div className="sheetTitle">{CONFIG.letterTitle}</div>
          <div className="sheetBody">{CONFIG.letterBody}</div>
          <div className="sheetSign">— {CONFIG.yourName}</div>
        </div>

        {/* ป้ายเล็ก */}
        <div className="stamp">❤</div>
      </div>

      <div className="actions">
        <PrimaryButton onClick={handle}>{opened ? 'กำลังเปิด...' : 'เปิดจดหมาย'}</PrimaryButton>
        <GhostButton onClick={handle}>ข้ามไปหน้าเซอร์ไพรส์</GhostButton>
      </div>
    </div>
  )
}

/* ===== Screen 2: Tree (typing) ===== */
function TreeScreen({ onNext }) {
  const baseLines = useMemo(() => buildPrettyTree({ levels: 13 }), [])
  const typedLines = useTypeLines(baseLines, 55, true)
  const done = typedLines.length >= baseLines.length

  const [twinkle, setTwinkle] = useState(0)
  useEffect(() => {
    if (!done) return
    const id = setInterval(() => setTwinkle((x) => x + 1), 420)
    return () => clearInterval(id)
  }, [done])

  const treeText = useMemo(() => {
    const finalLines = typedLines.map((ln) => (ln.includes('*') ? makeOrnamentsLine(ln, twinkle) : ln))
    return finalLines.join('\n')
  }, [typedLines, twinkle])

  return (
    <div className="s">
      <div className="head small">
        <div className="h1">Surprise ✨</div>
        <div className="h2">ต้นคริสต์มาสกำลังถูกวาดขึ้นมา…</div>
      </div>

      <div className="card soft">
        <pre className="ascii">{treeText}</pre>
        <div className={done ? 'fade show' : 'fade'}>
          <PrimaryButton onClick={onNext}>ไปต่อ</PrimaryButton>
        </div>
      </div>
    </div>
  )
}

/* ===== Screen 3: CountUp ===== */
function TimerScreen({ onNext, t }) {
  return (
    <div className="s">
      <div className="head small">
      </div>

      <div className="card soft">
        <div className="timerGrid">
          <div className="tBox">
            <div className="tNum">{t.days}</div>
            <div className="tLbl">วัน</div>
          </div>
          <div className="tBox">
            <div className="tNum">{t.hours}</div>
            <div className="tLbl">ชั่วโมง</div>
          </div>
          <div className="tBox">
            <div className="tNum">{t.mins}</div>
            <div className="tLbl">นาที</div>
          </div>
          <div className="tBox">
            <div className="tNum">{t.secs}</div>
            <div className="tLbl">วินาที</div>
          </div>
        </div>
      </div>

      {/* ✅ ปุ่มติดล่าง ไม่หายแน่นอน */}
      <div className="bottomBar">
        <button className="btn primary full" onClick={onNext}>
          ไปหน้าถัดไป ❤️
        </button>
      </div>
    </div>
  )
}

/* ===== Screen 4: Album placeholder (ยังไม่ต้องใส่รูป) ===== */
function LoveCircleScreen({ onNext }) {
  // จำนวนคำรอบวง (ปรับได้)
  const count = 22
  const step = 360 / count

  return (
    <div className="s centerAll">
      <div className="loveWrap">
        <div className="loveCircle">
          {Array.from({ length: count }).map((_, i) => (
            <span
              key={i}
              className="loveWord"
              style={{
                transform: `rotate(${i * step}deg) translate(0, -140px) rotate(${-i * step}deg)`
              }}
            >
              รัก
            </span>
          ))}
        </div>

        <div className="loveImage">
          {/* ถ้ายังไม่ใส่รูป ให้ปล่อยเป็นวงกลมขาวไว้ก่อน */}
          <img
            src="/assets/Namtan.png"
            alt="love"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          <div className="loveFallback">รูปของเรา</div>
        </div>
      </div>

      <div className="bottomBar">
        <button className="btn primary full" onClick={onNext}>
          ไปต่อ ❤️
        </button>
      </div>
    </div>
  )
}



/* ===== Screen 5: Final ===== */
function FinalScreen({ onRestart }) {
  return (
    <div className="s">
      <div className="head small">
        <div className="h1">Merry Christmas 🎄</div>
      </div>

      <div className="card soft center">
        <div className="bigYes">❤ ❤ ❤ ❤ ❤</div>
        <PrimaryButton onClick={onRestart}>ดูใหม่อีกรอบ</PrimaryButton>
      </div>
    </div>
  )
}

export default function App() {
  const t = useCountUp(CONFIG.startDate)
  const photos = CONFIG.photos || []

  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)

  const [playing, setPlaying] = useState(false)
  const [needsTap, setNeedsTap] = useState(false)
  const audioRef = useRef(null)

  const go = (to) => {
    setDir(to > step ? 1 : -1)
    setStep(to)
  }
  const enableMusicByTap = async () => {
  const a = audioRef.current
  if (!a) return
  try {
    a.muted = false
    await a.play()
    setPlaying(true)
    setNeedsTap(false)
  } catch {
    setNeedsTap(true)
  }
}


  const toggleMusic = async () => {
    const a = audioRef.current
    if (!a) return
    try {
      if (a.paused) {
        await a.play()
        setPlaying(true)
      } else {
        a.pause()
        setPlaying(false)
      }
    } catch {}
  }

  const screens = [
  <EnvelopeScreen
    onOpen={() => go(1)}
    audioRef={audioRef}
    setPlaying={setPlaying}
  />,
  <TreeScreen onNext={() => go(2)} />,
  <TimerScreen onNext={() => go(3)} t={t} />,
  <LoveCircleScreen onNext={() => go(4)} />,
  <FinalScreen onRestart={() => go(0)} />
]


  return (
    <PhoneFrame>
      <div className="topBarInPhone">
        <div className="brandLeft">
          <span className="brandText">{CONFIG.herName}</span>
        </div>
        <button className="miniBtn" onClick={toggleMusic} aria-label="music">
          {playing ? '⏸' : '▶'}
        </button>
      </div>

      <div className={dir === 1 ? 'stack slideL' : 'stack slideR'} key={step}>
        {screens[step]}
      </div>

      <audio ref={audioRef} src={CONFIG.songSrc} preload="auto" loop crossOrigin="anonymous" />
      <style>{styles}</style>
    </PhoneFrame>
  )
}

const styles = `
  :root{
    --pink1: #ffe8ee;
    --pink2: #ffd6e1;
    --pink3: #fff4f7;

    --ink: #111;
    --muted: rgba(17,17,17,.62);

    --card: rgba(255,255,255,.72);
    --bd: rgba(17,17,17,.12);

    --shadow: 0 18px 60px rgba(0,0,0,.12);
  }

  *{ box-sizing:border-box; }
  body{ margin:0; background: var(--pink1); color: var(--ink); }

  .wrap{
    min-height:100vh;
    display:grid;
    place-items:center;
    padding:24px;
    background:
      radial-gradient(900px 520px at 20% 0%, rgba(255,255,255,.85), transparent 60%),
      radial-gradient(900px 520px at 80% 10%, rgba(255,255,255,.55), transparent 60%),
      linear-gradient(180deg, var(--pink3), var(--pink1));
    font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;
  }

  .phone{
    width: min(420px, 94vw);
    height: min(840px, 92vh);
    border-radius: 34px;
    background: rgba(255,255,255,.45);
    border: 1px solid rgba(0,0,0,.10);
    box-shadow: 0 28px 90px rgba(0,0,0,.18), 0 0 0 1px rgba(255,255,255,.65) inset;
    overflow:hidden;
    position:relative;
    backdrop-filter: blur(10px);
  }

  .phoneTop{
    height: 34px;
    display:flex;
    gap:10px;
    justify-content:center;
    align-items:center;
    opacity:.6;
  }
  .phoneTop .dot{ width:6px; height:6px; border-radius:99px; background: rgba(0,0,0,.35); }
  .phoneTop .speaker{ width:56px; height:6px; border-radius:99px; background: rgba(0,0,0,.20); }

  .screen{
    height: calc(100% - 34px);
    padding: 12px;
    position:relative;
  }

  .topBarInPhone{
    height: 44px;
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:10px;
    padding: 6px 10px;
    border-radius: 18px;
    background: rgba(255,255,255,.55);
    border: 1px solid rgba(0,0,0,.08);
  }
  .brandLeft{ display:flex; align-items:center; gap:8px; font-weight:900; }
  .brandText{ opacity:.9; }
  .miniBtn{
    width: 38px; height: 38px;
    border-radius: 14px;
    background: rgba(255,255,255,.75);
    border: 1px solid rgba(0,0,0,.10);
    color: rgba(0,0,0,.70);
    cursor:pointer;
    font-weight:900;
  }

  .stack{
    margin-top: 10px;
    height: calc(100% - 54px);
  }
  .slideL{ animation: inL .35s ease; }
  .slideR{ animation: inR .35s ease; }
  @keyframes inL{ from{ opacity:0; transform: translateX(18px);} to{ opacity:1; transform: translateX(0);} }
  @keyframes inR{ from{ opacity:0; transform: translateX(-18px);} to{ opacity:1; transform: translateX(0);} }

  .s{ height: 100%; display:flex; flex-direction:column; gap:12px; }

  .head{ padding: 6px 6px 0; }
  .head.small{ padding-top: 0; }
  .h1{ font-size: 28px; font-weight: 950; letter-spacing:.2px; }
  .h2{ margin-top: 6px; color: var(--muted); font-weight: 800; }

  .actions{ display:flex; gap:10px; flex-wrap:wrap; margin-top: 8px; }

  .btn{
    flex: 1;
    min-width: 140px;
    padding: 12px 14px;
    border-radius: 16px;
    font-weight: 950;
    border: 1px solid rgba(0,0,0,.10);
    cursor: pointer;
  }
  .btn.primary{
    background: #111;
    color: #fff;
    box-shadow: 0 16px 40px rgba(0,0,0,.14);
  }
  .btn.ghost{
    background: rgba(255,255,255,.75);
    color: rgba(0,0,0,.75);
  }

  .card{
    background: var(--card);
    border: 1px solid rgba(0,0,0,.10);
    border-radius: 22px;
    padding: 14px;
    box-shadow: var(--shadow);
    backdrop-filter: blur(10px);
  }
  .card.soft{
    background: rgba(255,255,255,.70);
  }
  .card.center{ display:grid; place-items:center; gap:14px; min-height: 240px; }

  /* ===== Envelope line art (เหมือนรูป) ===== */
  .envLine{
    position: relative;
    width: 100%;
    height: 320px;
    border-radius: 22px;
    background: rgba(255,255,255,.65);
    border: 1px solid rgba(0,0,0,.08);
    box-shadow: 0 18px 60px rgba(0,0,0,.10);
    overflow:hidden;
  }
  .envLineOuter{
    position:absolute;
    left: 8%;
    top: 18%;
    width: 84%;
    height: 62%;
    border-radius: 18px;
    border: 5px solid #111;
    background: rgba(255,255,255,.35);
  }
  /* เส้นพับด้านบนแบบโค้ง ๆ */
  .envLineFlapTop{
    position:absolute;
    left: 8%;
    top: 18%;
    width: 84%;
    height: 32%;
    border-top-left-radius: 18px;
    border-top-right-radius: 18px;
    border-top: 5px solid #111;
    border-left: 0;
    border-right: 0;
    border-bottom: 0;
    transform: translateY(-1px);
    clip-path: polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%);
    background: transparent;
  }
  /* เส้น X ด้านล่าง */
  .envLineX1{
    position:absolute;
    left: 8%;
    top: 18%;
    width: 84%;
    height: 62%;
    border-left: 0;
    border-top: 0;
    border-right: 0;
    border-bottom: 0;
    transform: translateY(0);
  }
  .envLineX1:before{
    content:"";
    position:absolute;
    left: 2%;
    bottom: 3%;
    width: 96%;
    height: 5px;
    background: #111;
    transform-origin: left bottom;
    transform: rotate(-29deg);
    border-radius: 999px;
  }
  .envLineX2{
    position:absolute;
    left: 8%;
    top: 18%;
    width: 84%;
    height: 62%;
  }
  .envLineX2:before{
    content:"";
    position:absolute;
    right: 2%;
    bottom: 3%;
    width: 96%;
    height: 5px;
    background: #111;
    transform-origin: right bottom;
    transform: rotate(29deg);
    border-radius: 999px;
  }

  /* กระดาษจดหมายที่โผล่ขึ้นเมื่อเปิด */
  .letterSheet{
    position:absolute;
    left: 50%;
    bottom: 12%;
    transform: translateX(-50%) translateY(28px);
    width: 78%;
    height: 56%;
    border-radius: 18px;
    background: rgba(255,255,255,.92);
    border: 1px solid rgba(0,0,0,.10);
    box-shadow: 0 20px 60px rgba(0,0,0,.10);
    padding: 14px;
    opacity: 0;
    transition: transform .8s cubic-bezier(.2,.8,.2,1), opacity .5s ease;
    overflow:auto;
  }

  .envLine.opened .letterSheet{
    transform: translateX(-50%) translateY(-10px);
    opacity: 1;
  }

  .sheetTitle{ font-weight: 950; font-size: 18px; }
  .sheetBody{
    margin-top: 10px;
    white-space: pre-line;
    line-height: 1.6;
    color: rgba(0,0,0,.78);
    font-weight: 750;
  }
  .sheetSign{
    margin-top: 12px;
    font-weight: 950;
    color: rgba(0,0,0,.70);
  }

  .stamp{
    position:absolute;
    right: 16px;
    bottom: 14px;
    width: 40px;
    height: 40px;
    border-radius: 14px;
    display:grid;
    place-items:center;
    background: rgba(255,255,255,.85);
    border: 1px solid rgba(0,0,0,.10);
  }

  /* ===== Tree + other screens ===== */
  .ascii{
    margin: 4px 0 10px;
    padding: 14px 14px;
    border-radius: 18px;
    background: rgba(255,255,255,.85);
    border: 1px solid rgba(0,0,0,.08);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    line-height: 1.05;
    font-size: 15px;
    white-space: pre;
    overflow: hidden;
  }
  .fade{ opacity:0; transform: translateY(8px); transition: .5s ease; }
  .fade.show{ opacity:1; transform: translateY(0); }

  .timerGrid{ display:grid; grid-template-columns: repeat(4, 1fr); gap:10px; margin-top: 6px; }
  .tBox{
    border-radius: 18px;
    background: rgba(255,255,255,.82);
    border: 1px solid rgba(0,0,0,.08);
    padding: 12px 10px;
    text-align:center;
  }
  .tNum{ font-size: 22px; font-weight: 950; }
  .tLbl{ margin-top: 4px; font-weight: 900; color: rgba(0,0,0,.55); }

  .photoBox{
    position:relative;
    border-radius: 18px;
    overflow:hidden;
    border: 1px solid rgba(0,0,0,.08);
    background: rgba(255,255,255,.82);
    aspect-ratio: 9/12;
    display:grid;
    place-items:center;
  }
  .photoBox img{ width:100%; height:100%; object-fit:cover; display:block; }
  .photoPlaceholder{
    display:grid;
    place-items:center;
    gap:10px;
    padding: 18px;
    text-align:center;
    color: rgba(0,0,0,.70);
  }
  .phIcon{ font-size: 46px; }
  .phText{ font-weight: 850; line-height: 1.35; }

  .navBtn{
    position:absolute;
    top:50%;
    transform: translateY(-50%);
    width: 44px; height: 44px;
    border-radius: 16px;
    border: 1px solid rgba(0,0,0,.10);
    background: rgba(255,255,255,.85);
    color: rgba(0,0,0,.75);
    font-size: 22px;
    cursor:pointer;
    display:grid;
    place-items:center;
  }
  .navBtn.left{ left: 10px; }
  .navBtn.right{ right: 10px; }

  .caption{
    margin-top: 10px;
    font-weight: 950;
    color: rgba(0,0,0,.78);
  }

  .bigYes{
    font-size: 22px;
    font-weight: 950;
    letter-spacing: 3px;
    color: rgba(0,0,0,.75);
  }
`

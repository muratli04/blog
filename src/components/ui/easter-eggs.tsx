'use client'
import { useState, useEffect, useRef, useCallback } from 'react'

/* ══ Konami Code: ↑↑↓↓←→←→ ══ */
const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight']

function spawnEmojiRain() {
  const emojis = ['🌸','💜','✨','🚀','💻','🎉','💡','🌟','👩‍💻','💖']
  const container = document.createElement('div')
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9997;overflow:hidden;'
  document.body.appendChild(container)

  const style = document.createElement('style')
  style.textContent = `@keyframes emoji-rain{0%{top:-60px;opacity:1}100%{top:110vh;opacity:0.3}}`
  document.head.appendChild(style)

  for(let i=0;i<40;i++){
    const el=document.createElement('div')
    const em=emojis[Math.floor(Math.random()*emojis.length)]
    el.style.cssText=`position:absolute;left:${Math.random()*100}vw;font-size:${1.5+Math.random()*2}rem;animation:emoji-rain ${2+Math.random()*2}s ${Math.random()*1.5}s linear forwards;`
    el.textContent=em
    container.appendChild(el)
  }

  setTimeout(()=>{container.remove();style.remove()},5000)
}

export function KonamiEasterEgg() {
  const [seq, setSeq] = useState<string[]>([])
  const [active, setActive] = useState(false)

  useEffect(()=>{
    const fn=(e:KeyboardEvent)=>{
      setSeq(p=>{
        const n=[...p,e.key].slice(-8)
        if(n.join(',')===KONAMI.join(',')){
          setActive(true)
          spawnEmojiRain()
          setTimeout(()=>setActive(false),4000)
          return []
        }
        return n
      })
    }
    window.addEventListener('keydown',fn)
    return ()=>window.removeEventListener('keydown',fn)
  },[])

  if(!active) return null

  return (
    <div className="fixed inset-0 z-[9990] flex items-center justify-center pointer-events-none">
      <div className="text-center animate-bounce">
        <div className="text-6xl mb-4">🎮</div>
        <div className="text-2xl font-black text-white px-8 py-4 rounded-2xl"
          style={{background:'linear-gradient(135deg,#ec4899,#a855f7)',boxShadow:'0 0 60px rgba(236,72,153,0.8)'}}>
          Konami Kodu! 🏆
        </div>
        <div className="text-white/80 text-sm mt-2">Elif'in gizli özelliğini buldun!</div>
      </div>
    </div>
  )
}

/* ══ Terminal Easter Egg (E·A logosuna 5x tıklama) ══ */
const COMMANDS: Record<string, string[]> = {
  help:     ['Kullanılabilir komutlar: help, about, skills, hire, joke, whoami'],
  whoami:   ['Sen: Harika bir işveren adayı 👀'],
  about:    ['Elif Akmeşe — 4. sınıf Yazılım Mühendisliği öğrencisi.',
             'SQL, C#, Next.js, Node.js tutkunu.',
             'Uçtan uca projeler geliştiriyor.'],
  skills:   ['► Python  ► C#  ► TypeScript',
             '► Next.js  ► React  ► SQL',
             '► Node.js  ► PostgreSQL  ► Git'],
  hire:     ['Elif işe alınmaya hazır! 🎉','→ elf.akmse208@gmail.com'],
  joke:     ['Neden yazılımcılar karanlığı sever?','...','Çünkü ışık bug çeker. 🐛'],
  clear:    [],
}

interface Line { text: string; type: 'input'|'output'|'error' }

export function TerminalEasterEgg({ triggerCount }: { triggerCount: number }) {
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState<Line[]>([
    { text: 'Elif Akmeşe Terminal v1.0 — "help" yazarak başla', type:'output' },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLInputElement>(null)

  useEffect(()=>{
    if(triggerCount>=5){ setOpen(true); setTimeout(()=>inputRef.current?.focus(),100) }
  },[triggerCount])

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}) },[lines])

  const run = useCallback((raw:string)=>{
    const cmd=raw.trim().toLowerCase()
    if(!cmd) return
    const out: Line[] = [{text:`$ ${raw}`, type:'input'}]

    if(cmd in COMMANDS){
      if(cmd==='clear'){ setLines([{text:'Terminal temizlendi.',type:'output'}]); return }
      COMMANDS[cmd].forEach(t=>out.push({text:t,type:'output'}))
    } else {
      out.push({text:`Komut bulunamadı: "${cmd}". "help" yazın.`, type:'error'})
    }

    setLines(p=>[...p,...out])
    setHistory(p=>[cmd,...p])
    setHistIdx(-1)
  },[])

  const keyDown=(e:React.KeyboardEvent)=>{
    if(e.key==='Enter'){run(input);setInput('')}
    else if(e.key==='ArrowUp'){const i=Math.min(histIdx+1,history.length-1);setHistIdx(i);setInput(history[i]??'')}
    else if(e.key==='ArrowDown'){const i=Math.max(histIdx-1,-1);setHistIdx(i);setInput(i===-1?'':history[i]??'')}
    else if(e.key==='Escape') setOpen(false)
  }

  if(!open) return null

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4" onClick={()=>setOpen(false)}>
      <div className="absolute inset-0" style={{background:'rgba(0,0,0,0.7)',backdropFilter:'blur(4px)'}}/>
      <div className="relative w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl border border-pink-500/30"
        style={{background:'#0d0014'}} onClick={e=>e.stopPropagation()}>

        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-pink-900/40" style={{background:'#1a0028'}}>
          <button onClick={()=>setOpen(false)} className="w-3.5 h-3.5 rounded-full bg-red-500 hover:bg-red-400 transition-colors"/>
          <div className="w-3.5 h-3.5 rounded-full bg-yellow-500"/>
          <div className="w-3.5 h-3.5 rounded-full bg-green-500"/>
          <span className="ml-2 text-xs text-pink-300/70 font-mono">elif@portfolio ~ terminal</span>
        </div>

        {/* Output */}
        <div className="p-4 h-72 overflow-y-auto font-mono text-sm space-y-1.5 scrollbar-thin">
          {lines.map((l,i)=>(
            <div key={i} className={l.type==='input'?'text-pink-400':l.type==='error'?'text-red-400':'text-emerald-300'}>
              {l.text}
            </div>
          ))}
          <div ref={bottomRef}/>
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-pink-900/40" style={{background:'#0a000f'}}>
          <span className="text-pink-500 font-mono text-sm">$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={keyDown}
            placeholder="komut girin..."
            className="flex-1 bg-transparent text-white font-mono text-sm focus:outline-none placeholder-pink-800"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}

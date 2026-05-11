'use client'
import { useState, useEffect, useRef } from 'react'

function spawnConfetti() {
  const colors = ['#f472b6','#c084fc','#34d399','#fbbf24','#60a5fa','#fb923c']
  const container = document.createElement('div')
  container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9998;overflow:hidden;'
  document.body.appendChild(container)

  const style = document.createElement('style')
  style.textContent = `
    @keyframes conf-fall {
      0%   { transform: translate(var(--x0), -20px) rotate(0deg); opacity: 1; }
      100% { transform: translate(var(--xf), 110vh) rotate(var(--r)); opacity: 0; }
    }
  `
  document.head.appendChild(style)

  for(let i=0;i<90;i++){
    const el=document.createElement('div')
    const x0=Math.random()*100, xf=x0+(Math.random()-0.5)*40
    const size=6+Math.random()*10
    const dur=1.5+Math.random()*1.5
    const delay=Math.random()*0.8
    const color=colors[Math.floor(Math.random()*colors.length)]
    const shape=Math.random()>0.5?'50%':'3px'
    el.style.cssText=`
      position:absolute; left:${x0}vw; top:0;
      width:${size}px; height:${size}px; border-radius:${shape};
      background:${color};
      --x0:0px; --xf:${(xf-x0)*8}px; --r:${Math.random()*720-360}deg;
      animation: conf-fall ${dur}s ${delay}s ease-in forwards;
    `
    container.appendChild(el)
  }

  setTimeout(()=>{ container.remove(); style.remove() }, 4000)
}

export function HireMeButton() {
  const [clicked, setClicked] = useState(false)
  const [show, setShow]       = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(()=>{
    const t = setTimeout(()=>setShow(true), 3000)
    return ()=>clearTimeout(t)
  },[])

  const handle = () => {
    setClicked(true)
    spawnConfetti()
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(()=>setClicked(false), 3000)
  }

  if(!show) return null

  return (
    <>
      <button
        onClick={handle}
        className="fixed bottom-8 right-8 z-[100] group"
        aria-label="Beni İşe Al"
        style={{filter:'drop-shadow(0 8px 24px rgba(236,72,153,0.5))'}}
      >
        <span className={`flex items-center gap-2 px-5 py-3.5 rounded-full font-bold text-white text-sm
          bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600
          shadow-lg transition-all duration-300
          ${clicked?'scale-110':'animate-bounce hover:scale-110 hover:shadow-pink-400/60'}`}>
          {clicked ? '🎉 Harika! İletişime Geç!' : '✨ Beni İşe Al!'}
        </span>
      </button>

      {clicked && (
        <div className="fixed bottom-24 right-8 z-[100] animate-fadeInUp">
          <div className="bg-white rounded-2xl p-4 shadow-2xl border border-pink-100 max-w-xs">
            <p className="text-sm font-bold text-[#1a0028] mb-1">🌸 Merhaba!</p>
            <p className="text-xs text-[#7c4d99] mb-3">Birlikte harika şeyler yapabiliriz.</p>
            <a href="mailto:elf.akmse208@gmail.com"
              className="block text-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 transition-all">
              📧 Email Gönder
            </a>
          </div>
        </div>
      )}
    </>
  )
}

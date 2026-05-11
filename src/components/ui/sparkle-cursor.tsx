'use client'
import { useEffect, useRef, useCallback } from 'react'
import { createRoot } from 'react-dom/client'

const COLORS = ['#f472b6','#c084fc','#34d399','#fb923c','#60a5fa']
const SIZES  = ['1.2rem','0.85rem','0.6rem']
const ANIMS  = ['sc-fall1','sc-fall2','sc-fall3']

function rand(min:number,max:number){return Math.floor(Math.random()*(max-min+1))+min}
function pick<T>(arr:T[]):T{return arr[rand(0,arr.length-1)]}
function dist(a:{x:number;y:number},b:{x:number;y:number}){return Math.sqrt((b.x-a.x)**2+(b.y-a.y)**2)}

export function SparkleCursor() {
  const last = useRef({ts:0, pos:{x:0,y:0}})
  const count = useRef(0)

  const spawn = useCallback((x:number,y:number)=>{
    const el = document.createElement('div')
    el.style.cssText=`position:fixed;left:${x}px;top:${y}px;font-size:${pick(SIZES)};color:${pick(COLORS)};pointer-events:none;z-index:9999;animation-name:${ANIMS[count.current++%3]};animation-duration:1200ms;animation-fill-mode:forwards;`
    document.body.appendChild(el)
    const root=createRoot(el)
    root.render(<span>✦</span>)
    setTimeout(()=>{root.unmount();el.remove()},1200)
  },[])

  useEffect(()=>{
    const style=document.createElement('style')
    style.textContent=`
      @keyframes sc-fall1{0%{opacity:1;transform:translate(0,0) rotate(0deg) scale(1)}100%{opacity:0;transform:translate(-30px,60px) rotate(180deg) scale(0)}}
      @keyframes sc-fall2{0%{opacity:1;transform:translate(0,0) rotate(0deg) scale(1)}100%{opacity:0;transform:translate(30px,70px) rotate(-180deg) scale(0)}}
      @keyframes sc-fall3{0%{opacity:1;transform:translate(0,0) rotate(0deg) scale(1)}100%{opacity:0;transform:translate(0,80px) rotate(270deg) scale(0)}}
    `
    document.head.appendChild(style)
    return ()=>style.remove()
  },[])

  useEffect(()=>{
    const move=(e:{clientX:number;clientY:number})=>{
      const now=Date.now(), pos={x:e.clientX,y:e.clientY}
      if(now-last.current.ts>180 && dist(last.current.pos,pos)>60){
        spawn(pos.x,pos.y)
        last.current={ts:now,pos}
      }
    }
    window.addEventListener('mousemove',move)
    return ()=>window.removeEventListener('mousemove',move)
  },[spawn])

  return null
}

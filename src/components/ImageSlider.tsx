'use client'

import { useState, useEffect } from 'react'

export function ImageSlider({images}:{images:string[]}) {
  const [cur,setCur]=useState(0)
  useEffect(()=>{
    if(images.length<=1)return
    const t=setInterval(()=>setCur(c=>(c+1)%images.length),3200)
    return ()=>clearInterval(t)
  },[images.length])
  if(!images.length)return null
  return (
    <div className="relative h-52 overflow-hidden bg-pink-100/20 group">
      {images.map((img,i)=>(
        <div key={i} className="absolute inset-0 transition-transform duration-700 ease-in-out"
          style={{transform:`translateX(${(i-cur)*100}%)`}}>
          <img src={img} alt="" className="w-full h-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"/>
        </div>
      ))}
      {images.length>1&&<>
        <button onClick={()=>setCur(c=>(c-1+images.length)%images.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-pink-500/60">‹</button>
        <button onClick={()=>setCur(c=>(c+1)%images.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-pink-500/60">›</button>
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
          {images.map((_,i)=>(
            <button key={i} onClick={()=>setCur(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i===cur?'bg-pink-400 w-5':'bg-white/50 w-1.5'}`}/>
          ))}
        </div>
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/30 text-white text-[10px]">{cur+1}/{images.length}</div>
      </>}
    </div>
  )
}

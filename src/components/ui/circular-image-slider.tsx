'use client'
import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

interface CircularImageSliderProps {
  images: string[]
  autoplay?: boolean
}

function calculateGap(width: number) {
  const minWidth = 400; const maxWidth = 900
  const minGap = 48;   const maxGap = 80
  if (width <= minWidth) return minGap
  if (width >= maxWidth) return maxGap
  return minGap + (maxGap - minGap) * ((width - minWidth) / (maxWidth - minWidth))
}

export function CircularImageSlider({ images, autoplay = true }: CircularImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [hoverPrev, setHoverPrev] = useState(false)
  const [hoverNext, setHoverNext] = useState(false)
  const [containerWidth, setContainerWidth] = useState(600)
  const containerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const len = useMemo(() => images.length, [images])

  useEffect(() => {
    const update = () => { if (containerRef.current) setContainerWidth(containerRef.current.offsetWidth) }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    if (!autoplay || len <= 1) return
    timerRef.current = setInterval(() => setActiveIndex(p => (p + 1) % len), 4000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [autoplay, len])

  const go = useCallback((dir: 1 | -1) => {
    setActiveIndex(p => (p + dir + len) % len)
    if (timerRef.current) clearInterval(timerRef.current)
  }, [len])

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1) }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [go])

  function getStyle(index: number): React.CSSProperties {
    const gap = calculateGap(containerWidth)
    const stickUp = gap * 0.75
    const isActive = index === activeIndex
    const isLeft  = (activeIndex - 1 + len) % len === index
    const isRight = (activeIndex + 1) % len === index
    if (isActive) return {
      zIndex: 3, opacity: 1, pointerEvents: 'auto',
      transform: 'translateX(0) translateY(0) scale(1) rotateY(0deg)',
      transition: 'all 0.75s cubic-bezier(.4,2,.3,1)',
    }
    if (isLeft)  return {
      zIndex: 2, opacity: 1, pointerEvents: 'auto',
      transform: `translateX(-${gap}px) translateY(-${stickUp}px) scale(0.82) rotateY(16deg)`,
      transition: 'all 0.75s cubic-bezier(.4,2,.3,1)',
    }
    if (isRight) return {
      zIndex: 2, opacity: 1, pointerEvents: 'auto',
      transform: `translateX(${gap}px) translateY(-${stickUp}px) scale(0.82) rotateY(-16deg)`,
      transition: 'all 0.75s cubic-bezier(.4,2,.3,1)',
    }
    return { zIndex: 1, opacity: 0, pointerEvents: 'none', transition: 'all 0.75s cubic-bezier(.4,2,.3,1)' }
  }

  if (!images.length) return null

  return (
    <div className="w-full flex flex-col items-center gap-6 select-none">
      {/* 3D image stack */}
      <div ref={containerRef} className="relative w-full" style={{ height: '260px', perspective: '1000px' }}>
        <AnimatePresence>
          {images.map((src, i) => (
            <motion.img
              key={src + i}
              src={src}
              alt={`Görsel ${i + 1}`}
              className="absolute inset-0 w-full h-full object-cover rounded-2xl shadow-2xl cursor-pointer"
              style={getStyle(i)}
              onClick={() => { setActiveIndex(i); if (timerRef.current) clearInterval(timerRef.current) }}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Controls */}
      {len > 1 && (
        <div className="flex items-center gap-6">
          <button
            onClick={() => go(-1)}
            onMouseEnter={() => setHoverPrev(true)}
            onMouseLeave={() => setHoverPrev(false)}
            className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg"
            style={{ background: hoverPrev ? '#ec4899' : 'rgba(244,114,182,0.15)', border: '1.5px solid rgba(244,114,182,0.35)' }}
            aria-label="Önceki">
            <FaArrowLeft size={16} color={hoverPrev ? '#fff' : '#ec4899'} />
          </button>

          {/* Dots */}
          <div className="flex gap-2">
            {images.map((_, i) => (
              <button key={i} onClick={() => { setActiveIndex(i); if (timerRef.current) clearInterval(timerRef.current) }}
                className="rounded-full transition-all duration-300"
                style={{ width: i === activeIndex ? '20px' : '8px', height: '8px', background: i === activeIndex ? '#ec4899' : 'rgba(244,114,182,0.35)' }}/>
            ))}
          </div>

          <button
            onClick={() => go(1)}
            onMouseEnter={() => setHoverNext(true)}
            onMouseLeave={() => setHoverNext(false)}
            className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg"
            style={{ background: hoverNext ? '#ec4899' : 'rgba(244,114,182,0.15)', border: '1.5px solid rgba(244,114,182,0.35)' }}
            aria-label="Sonraki">
            <FaArrowRight size={16} color={hoverNext ? '#fff' : '#ec4899'} />
          </button>
        </div>
      )}

      {/* Counter */}
      {len > 1 && (
        <p className="text-xs" style={{ color: 'var(--txt-muted)' }}>{activeIndex + 1} / {len}</p>
      )}
    </div>
  )
}

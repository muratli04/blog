'use client'
import React from 'react'
import {
  IoPersonOutline,
  IoCodeSlashOutline,
  IoFolderOpenOutline,
  IoDocumentTextOutline,
  IoBriefcaseOutline,
  IoMailOutline,
} from 'react-icons/io5'

interface MenuItem {
  title: string
  id: string
  icon: React.ReactNode
  gradientFrom: string
  gradientTo: string
}

const NAV_ITEMS: MenuItem[] = [
  { title: 'Hakkımda',  id: 'about',      icon: <IoPersonOutline />,       gradientFrom: '#ec4899', gradientTo: '#f472b6' },
  { title: 'Beceriler', id: 'skills',     icon: <IoCodeSlashOutline />,     gradientFrom: '#a855f7', gradientTo: '#c084fc' },
  { title: 'Projeler',  id: 'projects',   icon: <IoFolderOpenOutline />,    gradientFrom: '#10b981', gradientTo: '#34d399' },
  { title: 'Yazılarım', id: 'blog',       icon: <IoDocumentTextOutline />,  gradientFrom: '#f59e0b', gradientTo: '#fbbf24' },
  { title: 'Deneyim',   id: 'experience', icon: <IoBriefcaseOutline />,     gradientFrom: '#3b82f6', gradientTo: '#60a5fa' },
  { title: 'İletişim',  id: 'contact',    icon: <IoMailOutline />,          gradientFrom: '#ec4899', gradientTo: '#a855f7' },
]

interface GradientMenuProps {
  onNavigate?: (id: string) => void
}

export default function GradientMenu({ onNavigate }: GradientMenuProps) {
  return (
    <ul className="flex gap-3">
      {NAV_ITEMS.map(({ title, id, icon, gradientFrom, gradientTo }) => (
        <li
          key={id}
          onClick={() => onNavigate?.(id)}
          style={{ '--gf': gradientFrom, '--gt': gradientTo } as React.CSSProperties}
          className="
            relative w-[42px] h-[42px] bg-white/10 backdrop-blur-sm shadow-md
            rounded-full flex items-center justify-center
            transition-all duration-500 hover:w-[130px] hover:shadow-none
            group cursor-pointer border border-white/20
            overflow-hidden
          "
        >
          {/* Gradient fill */}
          <span className="absolute inset-0 rounded-full opacity-0 transition-all duration-500 group-hover:opacity-100"
            style={{ background: `linear-gradient(45deg, var(--gf), var(--gt))` }} />
          {/* Glow */}
          <span className="absolute top-[8px] inset-x-0 h-full rounded-full -z-10 blur-[14px] opacity-0 transition-all duration-500 group-hover:opacity-40"
            style={{ background: `linear-gradient(45deg, var(--gf), var(--gt))` }} />

          {/* Icon (fades out on hover) */}
          <span className="relative z-10 text-[18px] transition-all duration-300 group-hover:scale-0 group-hover:opacity-0"
            style={{ color: gradientFrom }}>
            {icon}
          </span>

          {/* Label (fades in on hover) */}
          <span className="absolute z-10 text-white text-[11px] font-semibold uppercase tracking-wider
            whitespace-nowrap transition-all duration-300 scale-0 opacity-0
            group-hover:scale-100 group-hover:opacity-100 delay-100">
            {title}
          </span>
        </li>
      ))}
    </ul>
  )
}

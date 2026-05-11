'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTheme } from './providers'
import { ImageSlider } from '../components/ImageSlider'
import { CircularImageSlider } from '../components/ui/circular-image-slider'
import GradientMenu from '../components/ui/gradient-menu'
import { SparkleCursor } from '../components/ui/sparkle-cursor'
import { KonamiEasterEgg, TerminalEasterEgg } from '../components/ui/easter-eggs'
import { loadLS, PROJECT_THEMES, SKILL_THEMES, DEFAULT_PROJECTS, DEFAULT_SKILLS, DEFAULT_ABOUT, DEFAULT_EXP, SEED_POSTS } from '../lib/shared'
import type { Post, Project, SkillCat, ExpItem, AboutData, Message } from '../lib/shared'

/* ══════════ SPARKLES ══════════ */
const SPARKLES = [
  {top:'12%',left:'8%', size:5,delay:'0s',  dur:'3.2s'},
  {top:'22%',left:'88%',size:3,delay:'0.8s',dur:'4.1s'},
  {top:'38%',left:'4%', size:6,delay:'1.5s',dur:'2.8s'},
  {top:'55%',left:'93%',size:4,delay:'2.2s',dur:'3.8s'},
  {top:'70%',left:'12%',size:3,delay:'0.4s',dur:'4.5s'},
  {top:'82%',left:'78%',size:5,delay:'1.1s',dur:'3.0s'},
  {top:'48%',left:'48%',size:3,delay:'3.0s',dur:'4.0s'},
  {top:'28%',left:'68%',size:4,delay:'1.8s',dur:'3.5s'},
  {top:'8%', left:'52%',size:6,delay:'0.6s',dur:'3.7s'},
  {top:'90%',left:'45%',size:4,delay:'1.3s',dur:'4.2s'},
]

/* ══════════ TypeWriter ══════════ */
function TypeWriter({words}:{words:string[]}) {
  const [text,setText]=useState('')
  const [wi,setWi]=useState(0)
  const [del,setDel]=useState(false)
  useEffect(()=>{
    const w=words[wi], speed=del?55:110
    const t=setTimeout(()=>{
      if(!del){const n=w.slice(0,text.length+1);setText(n);if(n===w)setTimeout(()=>setDel(true),2000)}
      else{const n=text.slice(0,-1);setText(n);if(n===''){setDel(false);setWi(i=>(i+1)%words.length)}}
    },speed)
    return ()=>clearTimeout(t)
  },[text,del,wi,words])
  return <span>{text}<span className="inline-block w-0.5 h-6 bg-pink-500 ml-0.5 animate-pulse align-middle"/></span>
}

/* ══════════ ProjectCard ══════════ */
function ProjectCard({p,idx,onOpen}:{p:Project;idx:number;onOpen:()=>void}) {
  const th=PROJECT_THEMES[p.color]
  return (
    <div onClick={onOpen} className={`group rounded-2xl overflow-hidden bg-gradient-to-br border transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl flex flex-col cursor-pointer reveal reveal-d${Math.min(idx+1,5)} ${th.grad} ${th.border}`}>
      {p.images.length>0
        ? <div className="relative"><ImageSlider images={p.images}/><div className="absolute inset-0 bg-transparent"/></div>
        : <div className="h-24 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-300"
            style={{background:'linear-gradient(135deg, rgba(244,114,182,0.1), rgba(192,132,252,0.1))'}}>
            {p.icon}
          </div>
      }
      <div className="p-6 flex flex-col flex-1">
        {p.images.length>0&&<div className="text-2xl mb-2">{p.icon}</div>}
        <h3 className="text-lg font-bold mb-2 leading-snug" style={{color:'var(--txt)'}}>{p.title}</h3>
        <p className="text-sm leading-relaxed mb-4 flex-1" style={{color:'var(--txt-muted)'}}>{p.desc}</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {p.tech.map(t=><span key={t} className={`px-2.5 py-1 rounded-lg text-xs font-medium ${th.tag}`}>{t}</span>)}
        </div>
        <span className="text-xs font-semibold text-pink-500 self-start">Detayı Gör →</span>
      </div>
    </div>
  )
}

/* ══════════ Detail Modal ══════════ */
function DetailModal({onClose,children}:{onClose:()=>void;children:React.ReactNode}) {
  useEffect(()=>{
    document.body.style.overflow='hidden'
    const fn=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()}
    window.addEventListener('keydown',fn)
    return ()=>{document.body.style.overflow='';window.removeEventListener('keydown',fn)}
  },[onClose])
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 backdrop-blur-sm" style={{background:'rgba(0,0,0,0.6)'}}/>
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl"
        style={{background:'var(--card)',border:'1px solid var(--border)',backdropFilter:'blur(20px)'}}
        onClick={e=>e.stopPropagation()}>
        <button onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all hover:scale-110"
          style={{background:'rgba(244,114,182,0.15)',color:'var(--txt)',border:'1px solid rgba(244,114,182,0.3)'}}>
          ✕
        </button>
        {children}
      </div>
    </div>
  )
}

/* ══════════ PostCard ══════════ */
const CAT_COLOR:Record<string,string>={teknik:'bg-blue-100 text-blue-600',kariyer:'bg-emerald-100 text-emerald-700',proje:'bg-purple-100 text-purple-700',kisisel:'bg-pink-100 text-pink-600'}
const CAT_LABEL:Record<string,string>={teknik:'💻 Teknik',kariyer:'🚀 Kariyer',proje:'📦 Proje',kisisel:'💭 Kişisel'}

function PostCard({post,onOpen}:{post:Post;onOpen:()=>void}) {
  return (
    <div className="glass rounded-2xl overflow-hidden hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-pink-200/30 reveal flex flex-col cursor-pointer" onClick={onOpen}>
      {post.images.length>0
        ?<div className="relative"><ImageSlider images={post.images}/><div className="absolute inset-0 bg-transparent"/></div>
        :<div className="h-20 flex items-center justify-center text-4xl"
          style={{background:'linear-gradient(135deg,rgba(244,114,182,0.15),rgba(192,132,252,0.15))'}}>
          {post.emoji}
        </div>}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${CAT_COLOR[post.category]??'bg-pink-100 text-pink-600'}`}>{CAT_LABEL[post.category]??post.category}</span>
          <span className="text-xs ml-auto" style={{color:'var(--txt-muted)'}}>{post.date}</span>
        </div>
        <h3 className="font-bold text-base mb-2 leading-snug" style={{color:'var(--txt)'}}>{post.title}</h3>
        <p className="text-sm leading-relaxed mb-4 flex-1 line-clamp-3" style={{color:'var(--txt-muted)'}}>{post.excerpt}</p>
        <span className="text-xs font-semibold text-pink-500 self-start">Devamını Oku →</span>
      </div>
    </div>
  )
}

/* ══════════ Scroll Reveal ══════════ */
function useScrollReveal(dep:unknown) {
  useEffect(()=>{
    const t=setTimeout(()=>{
      const obs=new IntersectionObserver(
        entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),
        {threshold:0.1}
      )
      document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(el=>obs.observe(el))
      return ()=>obs.disconnect()
    },80)
    return ()=>clearTimeout(t)
  },[dep])
}

/* ══════════ Bold parser for about text ══════════ */
function RichText({text}:{text:string}) {
  const parts=text.split(/\*\*(.*?)\*\*/g)
  return <>{parts.map((p,i)=>i%2===1?<span key={i} className="font-semibold text-pink-500">{p}</span>:<span key={i}>{p}</span>)}</>
}

const NAV=[
  {label:'Hakkımda',id:'about'},{label:'Beceriler',id:'skills'},
  {label:'Projeler',id:'projects'},{label:'Yazılarım',id:'blog'},
  {label:'Deneyim',id:'experience'},{label:'İletişim',id:'contact'},
]

/* ══════════════════════════════════════════════════════════ */
export default function Home() {
  const {theme,toggle}=useTheme()
  const [scrolled,setScrolled]=useState(false)
  const [menuOpen,setMenuOpen]=useState(false)
  const [isAdmin,setIsAdmin]=useState(false)
  const [posts,setPosts]=useState<Post[]>([])
  const [projects,setProjects]=useState<Project[]>([])
  const [skills,setSkills]=useState<SkillCat[]>([])
  const [about,setAbout]=useState<AboutData>(DEFAULT_ABOUT)
  const [exp,setExp]=useState<ExpItem[]>([])
  const [openPost,setOpenPost]=useState<Post|null>(null)
  const [openProject,setOpenProject]=useState<Project|null>(null)
  const [scrollPct,setScrollPct]=useState(0)
  const [logoClicks,setLogoClicks]=useState(0)
  const [contactForm,setContactForm]=useState({name:'',email:'',message:''})
  const [contactSent,setContactSent]=useState(false)
  const [contactLoading,setContactLoading]=useState(false)
  useScrollReveal(projects)

  useEffect(()=>{
    const fn=()=>{
      setScrolled(window.scrollY>60)
      const h=document.documentElement.scrollHeight-window.innerHeight
      setScrollPct(h>0?Math.round((window.scrollY/h)*100):0)
    }
    window.addEventListener('scroll',fn)
    return ()=>window.removeEventListener('scroll',fn)
  },[])

  useEffect(()=>{
    setIsAdmin(localStorage.getItem('elif-admin')==='true')
    setPosts(loadLS<Post[]>('elif-posts',SEED_POSTS).filter(p=>p.published).map(p=>({...p,images:p.images??[]})))
    setProjects(loadLS<Project[]>('elif-projects',DEFAULT_PROJECTS).map(p=>({...p,images:p.images??[]})))
    setSkills(loadLS<SkillCat[]>('elif-skills',DEFAULT_SKILLS))
    setAbout(loadLS<AboutData>('elif-about',DEFAULT_ABOUT))
    setExp(loadLS<ExpItem[]>('elif-exp',DEFAULT_EXP))
  },[])

  const scrollTo=useCallback((id:string)=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});setMenuOpen(false)},[])

  const submitContact=useCallback((e:React.FormEvent)=>{
    e.preventDefault()
    if(!contactForm.name.trim()||!contactForm.email.trim()||!contactForm.message.trim()) return
    setContactLoading(true)
    setTimeout(()=>{
      try{
        const msgs:Message[]=JSON.parse(localStorage.getItem('elif-messages')||'[]')
        const newMsg:Message={id:Date.now().toString(),name:contactForm.name.trim(),email:contactForm.email.trim(),message:contactForm.message.trim(),date:new Date().toISOString(),read:false}
        localStorage.setItem('elif-messages',JSON.stringify([newMsg,...msgs]))
        setContactSent(true)
        setContactForm({name:'',email:'',message:''})
        setTimeout(()=>setContactSent(false),5000)
      }catch{
        alert('Mesaj gönderilemedi. Lütfen tekrar deneyin.')
      }finally{
        setContactLoading(false)
      }
    },800)
  },[contactForm])

  const isDark=theme==='dark'

  /* 3D tilt handler */
  const tilt=(e:React.MouseEvent<HTMLDivElement>)=>{
    const el=e.currentTarget, r=el.getBoundingClientRect()
    const x=((e.clientX-r.left)/r.width-0.5)*18
    const y=((e.clientY-r.top)/r.height-0.5)*-18
    el.style.transform=`perspective(600px) rotateX(${y}deg) rotateY(${x}deg) scale3d(1.03,1.03,1.03)`
  }
  const resetTilt=(e:React.MouseEvent<HTMLDivElement>)=>{
    e.currentTarget.style.transform='perspective(600px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)'
  }

  return (
    <div className="min-h-screen overflow-x-hidden transition-colors duration-500">

      {/* Fun components */}
      <SparkleCursor/>
      <KonamiEasterEgg/>
      <TerminalEasterEgg triggerCount={logoClicks}/>

      {/* Scroll progress bar */}
      <div className="fixed top-0 left-0 z-[60] h-[3px] transition-all duration-150 rounded-r-full"
        style={{width:`${scrollPct}%`,background:'linear-gradient(90deg,#ec4899,#a855f7,#34d399)'}}/>

      {/* Blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[550px] h-[550px] rounded-full blur-[130px] animate-blob" style={{background:'var(--blob1)'}}/>
        <div className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full blur-[120px] animate-blob delay-2000" style={{background:'var(--blob2)'}}/>
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] rounded-full blur-[100px] animate-blob delay-4000" style={{background:'var(--blob3)'}}/>
      </div>

      {/* Sparkles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {SPARKLES.map((s,i)=>(
          <div key={i} className="absolute rounded-full animate-twinkle"
            style={{top:s.top,left:s.left,width:s.size,height:s.size,animationDelay:s.delay,animationDuration:s.dur,
                    background:i%3===0?'#f472b6':i%3===1?'#a78bfa':'#34d399'}}/>
        ))}
      </div>

      {/* Grid */}
      <div className="fixed inset-0 pointer-events-none z-0"
        style={{backgroundImage:`linear-gradient(${isDark?'rgba(255,255,255,0.025)':'rgba(219,39,119,0.06)'} 1px,transparent 1px),linear-gradient(90deg,${isDark?'rgba(255,255,255,0.025)':'rgba(219,39,119,0.06)'} 1px,transparent 1px)`,backgroundSize:'60px 60px'}}/>

      {/* ── NAVBAR ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled?'backdrop-blur-xl shadow-lg border-b':''}`}
        style={scrolled?{background:'var(--nav)',borderColor:'var(--border)'}:{}}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={()=>{setLogoClicks(c=>c+1);scrollTo('hero')}} className="text-xl font-black gradient-text tracking-tight shrink-0 select-none" title="😏">elif.dev</button>
          {/* Desktop gradient nav */}
          <div className="hidden md:flex">
            <GradientMenu onNavigate={scrollTo}/>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={toggle} className="w-10 h-10 rounded-full glass flex items-center justify-center text-lg hover:scale-110 transition-transform">
              {isDark?'☀️':'🌙'}
            </button>
            {isAdmin&&(
              <a href="/admin/dashboard" className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold
                         glass border hover:scale-105 transition-all" style={{borderColor:'rgba(244,114,182,0.4)',color:'var(--txt)'}}>
                🛠️
              </a>
            )}
            <button onClick={()=>setMenuOpen(!menuOpen)} className="md:hidden w-10 h-10 rounded-full glass flex items-center justify-center">
              {menuOpen?'✕':'☰'}
            </button>
          </div>
        </div>
        {menuOpen&&(
          <div className="md:hidden glass border-t mx-4 mb-4 rounded-2xl p-4 space-y-1" style={{borderColor:'var(--border)'}}>
            {NAV.map(item=>(
              <button key={item.id} onClick={()=>scrollTo(item.id)}
                className="block w-full text-left px-4 py-3 rounded-xl text-sm font-medium hover:bg-pink-500/10 transition-colors"
                style={{color:'var(--txt)'}}>
                {item.label}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ── HERO ── */}
      <section id="hero" className="relative min-h-screen flex items-center justify-center px-6 z-10">
        <div className="text-center max-w-4xl mx-auto animate-fadeInUp">
          <div className="mb-8 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass text-sm font-medium" style={{color:'var(--txt-muted)'}}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/>
            Yazılım Mühendisliği · 4. Sınıf
            <span className="text-lg animate-wave inline-block">👩‍💻</span>
          </div>
          <h1 className="text-7xl md:text-9xl font-black mb-4 tracking-tighter leading-none">
            <span className="gradient-text-pink">ELİF</span><br/>
            <span style={{color:'var(--txt)'}}>AKMEŞE</span>
          </h1>
          <p className="text-xl md:text-2xl mb-6 font-light" style={{color:'var(--txt-muted)'}}>
            <TypeWriter words={['Yazılım Mühendisi','Backend Geliştirici','Veri Tutkunu','Full-Stack Developer']}/>
          </p>
          <p className="text-base md:text-lg max-w-2xl mx-auto mb-12 leading-relaxed" style={{color:'var(--txt-muted)'}}>
            SQL, C#, Next.js ve Node.js ile uçtan uca projeler geliştiren; veri tabanı tasarımı ve arka plan teknolojileri üzerine kariyer inşa eden yazılım mühendisi.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <button onClick={()=>scrollTo('projects')}
              className="px-8 py-4 rounded-full font-semibold text-sm text-white bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 hover:opacity-90 hover:scale-105 transition-all animate-gradient-bg shadow-lg shadow-pink-500/30">
              ✦ Projelerimi Gör
            </button>
            <button onClick={()=>scrollTo('contact')}
              className="px-8 py-4 rounded-full font-semibold text-sm glass hover:scale-105 transition-all border"
              style={{borderColor:'rgba(244,114,182,0.3)',color:'var(--txt)'}}>
              İletişime Geç →
            </button>
          </div>
          <div className="flex items-center justify-center gap-10">
            {[{v:`${projects.length}+`,l:'Proje'},{v:'2 Ay',l:'Staj'},{v:'5+',l:'Teknoloji'}].map((s,i)=>(
              <div key={s.l} className="flex items-center gap-10">
                {i>0&&<div className="w-px h-8" style={{background:'var(--border)'}}/>}
                <div className="text-center">
                  <div className="text-2xl font-black gradient-text">{s.v}</div>
                  <div className="text-xs mt-1 uppercase tracking-wider" style={{color:'var(--txt-muted)'}}>{s.l}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-float">
          <div className="w-6 h-10 rounded-full border-2 border-pink-400/40 flex items-start justify-center pt-1.5">
            <div className="w-1.5 h-2.5 rounded-full bg-pink-500 animate-bounce"/>
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="relative py-28 px-6 z-10">
        <div className="max-w-6xl mx-auto">
          <Heading title="Hakkımda" sub="from-pink-500 to-fuchsia-600"/>
          <div className="grid md:grid-cols-2 gap-16 items-center mt-16">
            <div className="space-y-5 reveal-left">
              {about.paragraphs.map((p,i)=>(
                <p key={i} className="text-base leading-relaxed" style={{color:'var(--txt-muted)'}}><RichText text={p}/></p>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4 reveal-right">
              {[
                {icon:'🎓',l:'Üniversite',v:'Yakın Doğu Üniversitesi'},
                {icon:'🏛️',l:'Fakülte',   v:'YZ ve Bilişim Fakültesi'},
                {icon:'📍',l:'Konum',     v:'KKTC / Türkiye'},
                {icon:'📧',l:'Email',     v:'elf.akmse208@gmail.com'},
              ].map((c,i)=>(
                <div key={c.l} className={`glass glass-hover rounded-2xl p-5 reveal reveal-d${i+1}`}>
                  <div className="text-3xl mb-3">{c.icon}</div>
                  <div className="text-[10px] uppercase tracking-widest mb-1" style={{color:'var(--txt-muted)'}}>{c.l}</div>
                  <div className="text-sm font-medium" style={{color:'var(--txt)'}}>{c.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section id="skills" className="relative py-28 px-6 z-10">
        <div className="max-w-6xl mx-auto">
          <Heading title="Teknik Beceriler" sub="from-purple-500 to-emerald-500"/>
          <div className="grid md:grid-cols-2 gap-5 mt-16">
            {skills.map((cat,i)=>{
              const th=SKILL_THEMES[cat.color]
              return (
                <div key={cat.id} className={`rounded-2xl p-7 bg-gradient-to-br border reveal reveal-d${i+1} ${th.grad} ${th.border}`}>
                  <h3 className="font-bold text-base mb-5 flex items-center gap-2" style={{color:'var(--txt)'}}>
                    <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-pink-500 to-purple-500"/>
                    {cat.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {cat.items.map(sk=>(
                      <span key={sk} className={`px-3 py-1.5 rounded-full text-sm font-medium hover:scale-105 transition-transform cursor-default ${th.tag}`}>{sk}</span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section id="projects" className="relative py-28 px-6 z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-0">
            <Heading title="Projeler" sub="from-pink-500 to-emerald-500"/>
            {isAdmin&&(
              <a href="/admin/dashboard?tab=projects"
                className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold glass border hover:scale-105 transition-all mb-1"
                style={{borderColor:'rgba(244,114,182,0.4)',color:'var(--txt)'}}>
                ✏️ Düzenle
              </a>
            )}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
            {projects.map((p,i)=>(
              <div key={p.id} onMouseMove={tilt} onMouseLeave={resetTilt} style={{transition:'transform 0.3s ease',willChange:'transform'}}>
                <ProjectCard p={p} idx={i} onOpen={()=>setOpenProject(p)}/>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BLOG ── */}
      <section id="blog" className="relative py-28 px-6 z-10">
        <div className="max-w-6xl mx-auto">
          <Heading title="Yazılarım" sub="from-fuchsia-500 to-pink-500"/>
          <p className="text-sm text-center mt-3 reveal" style={{color:'var(--txt-muted)'}}>Yazılım, kariyer ve deneyimlerim hakkında notlar</p>
          {posts.length===0?(
            <div className="mt-16 text-center py-20 glass rounded-3xl reveal">
              <div className="text-6xl mb-4">📝</div>
              <p className="font-semibold text-lg mb-2" style={{color:'var(--txt)'}}>Henüz yazı yok</p>
              <p className="text-sm" style={{color:'var(--txt-muted)'}}>Yakında yazılar burada olacak.</p>
              {isAdmin&&<a href="/admin/dashboard" className="inline-flex items-center gap-2 px-6 py-3 mt-6 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 transition-all hover:scale-105">✨ Yazı Ekle</a>}
            </div>
          ):(
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
                {posts.map(p=>(
                  <div key={p.id} onMouseMove={tilt} onMouseLeave={resetTilt} style={{transition:'transform 0.3s ease',willChange:'transform'}}>
                    <PostCard post={p} onOpen={()=>setOpenPost(p)}/>
                  </div>
                ))}
              </div>
              {isAdmin&&<div className="text-center mt-10 reveal"><a href="/admin/dashboard" className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold glass border hover:scale-105 transition-all" style={{borderColor:'rgba(244,114,182,0.35)',color:'var(--txt)'}}>+ Yeni Yazı Ekle</a></div>}
            </>
          )}
        </div>
      </section>

      {/* ── EXPERIENCE ── */}
      <section id="experience" className="relative py-28 px-6 z-10">
        <div className="max-w-4xl mx-auto">
          <Heading title="Deneyim & Eğitim" sub="from-emerald-500 to-purple-500"/>
          <div className="relative mt-16">
            <div className="absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-pink-500 via-purple-500 to-emerald-500"/>
            <div className="space-y-8 pl-16">
              {exp.map((item,i)=>{
                const isPink=item.orgColor==='#ec4899'||item.orgColor?.includes('pink')
                const dotGrad=isPink?'from-pink-500 to-rose-600':'from-purple-500 to-violet-600'
                const dotSh=isPink?'shadow-pink-500/30':'shadow-purple-500/30'
                const badgeBg=isPink?'bg-pink-500/15 text-pink-500 dark:text-pink-300 border-pink-400/30':'bg-purple-500/15 text-purple-500 dark:text-purple-300 border-purple-400/30'
                return (
                  <div key={item.id} className={`relative reveal reveal-d${i+1}`}>
                    <div className={`absolute -left-[44px] w-9 h-9 rounded-full bg-gradient-to-br ${dotGrad} flex items-center justify-center text-lg shadow-lg ${dotSh}`}>{item.icon}</div>
                    <div className="glass rounded-2xl p-7">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                        <div>
                          <h3 className="text-xl font-bold" style={{color:'var(--txt)'}}>{item.title}</h3>
                          <p className="font-semibold mt-0.5" style={{color:item.orgColor}}>{item.org}</p>
                          {item.sub&&<p className="text-sm mt-0.5" style={{color:'var(--txt-muted)'}}>{item.sub}</p>}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${badgeBg}`}>{item.badge}</span>
                      </div>
                      <p className="text-sm leading-relaxed" style={{color:'var(--txt-muted)'}}>{item.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="relative py-28 px-6 z-10">
        <div className="max-w-5xl mx-auto">
          <Heading title="İletişime Geç" sub="from-emerald-500 to-pink-500"/>
          <p className="text-base text-center mt-6 mb-16 leading-relaxed reveal" style={{color:'var(--txt-muted)'}}>İş birliği, fırsatlar ya da sadece merhaba demek için — her zaman buradayım! 💌</p>
          <div className="grid md:grid-cols-2 gap-10 items-start">

            {/* Form */}
            <div className="glass rounded-3xl p-8 reveal-left">
              {contactSent?(
                <div className="text-center py-10">
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-xl font-black mb-2" style={{color:'var(--txt)'}}>Mesajın İletildi!</h3>
                  <p className="text-sm" style={{color:'var(--txt-muted)'}}>En kısa sürede dönüş yapacağım 💌</p>
                </div>
              ):(
                <form onSubmit={submitContact} className="space-y-5">
                  <h3 className="text-lg font-bold mb-6" style={{color:'var(--txt)'}}>✉️ Mesaj Gönder</h3>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{color:'var(--txt-muted)'}}>Adın</label>
                    <input value={contactForm.name} onChange={e=>setContactForm(p=>({...p,name:e.target.value}))} required placeholder="Adın Soyadın"
                      className="w-full px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
                      style={{background:'var(--card)',border:'1px solid var(--border)',color:'var(--txt)'}}/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{color:'var(--txt-muted)'}}>Email</label>
                    <input type="email" value={contactForm.email} onChange={e=>setContactForm(p=>({...p,email:e.target.value}))} required placeholder="ornek@mail.com"
                      className="w-full px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all"
                      style={{background:'var(--card)',border:'1px solid var(--border)',color:'var(--txt)'}}/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider" style={{color:'var(--txt-muted)'}}>Mesaj</label>
                    <textarea value={contactForm.message} onChange={e=>setContactForm(p=>({...p,message:e.target.value}))} required rows={5} placeholder="Merhaba, seninle çalışmak istiyorum..."
                      className="w-full px-4 py-3 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 transition-all resize-none"
                      style={{background:'var(--card)',border:'1px solid var(--border)',color:'var(--txt)'}}/>
                  </div>
                  <button type="submit" disabled={contactLoading}
                    className="w-full py-4 rounded-2xl font-bold text-white transition-all bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 shadow-lg shadow-pink-300/30">
                    {contactLoading?<span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>Gönderiliyor...</span>:'✨ Gönder'}
                  </button>
                </form>
              )}
            </div>

            {/* Contact info */}
            <div className="space-y-5 reveal-right">
              <div className="glass rounded-3xl p-6 space-y-1">
                {[
                  {icon:'📧',l:'Email',  v:'elf.akmse208@gmail.com',href:'mailto:elf.akmse208@gmail.com',col:'#ec4899'},
                  {icon:'📱',l:'KKTC',  v:'0533 887 34 47',         href:'tel:+905338873447',            col:'#a855f7'},
                  {icon:'📱',l:'Türkiye',v:'0546 699 72 75',         href:'tel:+905466997275',            col:'#10b981'},
                ].map(c=>(
                  <a key={c.l} href={c.href} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-pink-500/5 transition-colors group">
                    <span className="text-2xl">{c.icon}</span>
                    <div className="text-left flex-1">
                      <div className="text-[10px] uppercase tracking-widest" style={{color:'var(--txt-muted)'}}>{c.l}</div>
                      <div className="text-sm font-semibold mt-0.5 group-hover:opacity-80 transition-opacity" style={{color:c.col}}>{c.v}</div>
                    </div>
                    <span className="text-sm opacity-30 group-hover:opacity-70" style={{color:'var(--txt)'}}>→</span>
                  </a>
                ))}
              </div>
              <div className="glass rounded-3xl p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-gradient-to-br from-emerald-400 to-teal-500 shadow-md">🟢</div>
                <div>
                  <p className="font-bold text-sm" style={{color:'var(--txt)'}}>Şu an müsaitim!</p>
                  <p className="text-xs mt-0.5" style={{color:'var(--txt-muted)'}}>Yeni fırsatlara açığım, hemen yazın.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── POST DETAIL MODAL ── */}
      {openPost&&(
        <DetailModal onClose={()=>setOpenPost(null)}>
          <div className="p-8">
            {openPost.images.length>0
              ?<div className="mb-8"><CircularImageSlider images={openPost.images} autoplay/></div>
              :<div className="h-24 flex items-center justify-center text-5xl rounded-2xl mb-6"
                style={{background:'linear-gradient(135deg,rgba(244,114,182,0.15),rgba(192,132,252,0.15))'}}>{openPost.emoji}</div>
            }
            <div className="flex items-center gap-2 mb-4">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${CAT_COLOR[openPost.category]??'bg-pink-100 text-pink-600'}`}>{CAT_LABEL[openPost.category]??openPost.category}</span>
              <span className="text-xs ml-auto" style={{color:'var(--txt-muted)'}}>{openPost.date}</span>
            </div>
            <h2 className="text-2xl font-black mb-3 leading-snug" style={{color:'var(--txt)'}}>{openPost.title}</h2>
            <p className="text-sm leading-relaxed mb-3 font-medium" style={{color:'var(--txt-muted)'}}>{openPost.excerpt}</p>
            {openPost.content&&openPost.content!==openPost.excerpt&&(
              <p className="text-sm leading-relaxed mt-4 border-t pt-4" style={{color:'var(--txt-muted)',borderColor:'var(--border)'}}>{openPost.content}</p>
            )}
          </div>
        </DetailModal>
      )}

      {/* ── PROJECT DETAIL MODAL ── */}
      {openProject&&(()=>{
        const th=PROJECT_THEMES[openProject.color]
        return (
          <DetailModal onClose={()=>setOpenProject(null)}>
            <div className="p-8">
              {openProject.images.length>0
                ?<div className="mb-8"><CircularImageSlider images={openProject.images} autoplay/></div>
                :<div className="h-24 flex items-center justify-center text-5xl rounded-2xl mb-6"
                  style={{background:'linear-gradient(135deg,rgba(244,114,182,0.1),rgba(192,132,252,0.1))'}}>{openProject.icon}</div>
              }
              {openProject.images.length>0&&<div className="text-3xl mb-3">{openProject.icon}</div>}
              <h2 className="text-2xl font-black mb-3 leading-snug" style={{color:'var(--txt)'}}>{openProject.title}</h2>
              <p className="text-sm leading-relaxed mb-6" style={{color:'var(--txt-muted)'}}>{openProject.desc}</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {openProject.tech.map(t=><span key={t} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${th.tag}`}>{t}</span>)}
              </div>
              {openProject.link&&(
                <a href={openProject.link} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 hover:scale-105 transition-all shadow-lg shadow-pink-300/30">
                  Projeyi Gör →
                </a>
              )}
            </div>
          </DetailModal>
        )
      })()}

      {/* ── FOOTER ── */}
      <footer className="relative py-8 px-6 z-10 border-t" style={{borderColor:'var(--border)'}}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="gradient-text font-black text-lg tracking-tight">Elif Akmeşe</span>
          <p className="text-sm" style={{color:'var(--txt-muted)'}}>© 2024 Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-2 text-xs" style={{color:'var(--txt-muted)'}}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/>Çalışmaya hazır
          </div>
        </div>
      </footer>
    </div>
  )
}

function Heading({title,sub}:{title:string;sub:string}) {
  return (
    <div className="text-center reveal">
      <h2 className="text-4xl md:text-5xl font-black gradient-text">{title}</h2>
      <div className={`w-20 h-1 mx-auto mt-4 rounded-full bg-gradient-to-r ${sub}`}/>
    </div>
  )
}

'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ImageSlider } from '../../../components/ImageSlider'
import { PROJECT_THEMES, SKILL_THEMES, DEFAULT_PROJECTS, DEFAULT_SKILLS, DEFAULT_ABOUT, DEFAULT_EXP, SEED_POSTS } from '../../../lib/shared'
import type { Post, Project, SkillCat, ExpItem, AboutData, ProjectColor, SkillColor, Message } from '../../../lib/shared'

/* ══ helpers ══ */
function loadLS<T>(key:string,def:T):T { try{const r=localStorage.getItem(key);return r?JSON.parse(r):def}catch{return def} }
function saveLS(key:string,val:unknown){
  try{localStorage.setItem(key,JSON.stringify(val))}
  catch(e){
    if((e as DOMException).name==='QuotaExceededError')
      alert('Depolama alanı doldu! Mevcut görselleri silip tekrar deneyin.')
    else throw e
  }
}

/* ══ image compress + upload helper ══ */
function compressImage(file:File, maxPx=1000, quality=0.72):Promise<string> {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onerror=reject
    reader.onload=ev=>{
      const img=new Image()
      img.onerror=reject
      img.onload=()=>{
        let {width:w,height:h}=img
        if(w>maxPx||h>maxPx){
          if(w>=h){h=Math.round(h*maxPx/w);w=maxPx}
          else{w=Math.round(w*maxPx/h);h=maxPx}
        }
        const canvas=document.createElement('canvas')
        canvas.width=w; canvas.height=h
        canvas.getContext('2d')!.drawImage(img,0,0,w,h)
        resolve(canvas.toDataURL('image/jpeg',quality))
      }
      img.src=ev.target!.result as string
    }
    reader.readAsDataURL(file)
  })
}

function useImageUpload(current:string[], max:number, onAdd:(imgs:string[])=>void) {
  const ref=useRef<HTMLInputElement>(null)
  const [loading,setLoading]=useState(false)
  const pick=()=>ref.current?.click()
  const handle=(e:React.ChangeEvent<HTMLInputElement>)=>{
    const files=Array.from(e.target.files||[]).slice(0,max-current.length)
    if(!files.length){alert(`En fazla ${max} görsel ekleyebilirsiniz.`);return}
    setLoading(true)
    Promise.all(files.map(f=>compressImage(f)))
      .then(res=>{onAdd(res.filter(Boolean));setLoading(false);if(ref.current)ref.current.value=''})
      .catch(()=>{alert('Görsel işlenemedi.');setLoading(false)})
  }
  return {ref,loading,pick,handle}
}

/* ══ Mini slider for lists ══ */
function MiniSlider({images}:{images:string[]}) {
  const [i,setI]=useState(0)
  useEffect(()=>{if(images.length<=1)return;const t=setInterval(()=>setI(c=>(c+1)%images.length),2800);return()=>clearInterval(t)},[images.length])
  if(!images.length)return null
  return(
    <div className="relative h-14 w-14 rounded-xl overflow-hidden shrink-0">
      {images.map((img,idx)=><img key={idx} src={img} alt="" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700" style={{opacity:idx===i?1:0}}/>)}
    </div>
  )
}

/* ══ Modal preview slider ══ */
function PreviewSlider({images,onRemove}:{images:string[];onRemove:(i:number)=>void}) {
  const [cur,setCur]=useState(0)
  useEffect(()=>{if(images.length<=1)return;const t=setInterval(()=>setCur(c=>(c+1)%images.length),3000);return()=>clearInterval(t)},[images.length])
  if(!images.length)return null
  return(
    <div className="space-y-3">
      <div className="relative h-44 rounded-2xl overflow-hidden border-2 border-pink-200">
        {images.map((img,i)=>(
          <div key={i} className="absolute inset-0 transition-transform duration-700" style={{transform:`translateX(${(i-cur)*100}%)`}}>
            <img src={img} alt="" className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"/>
          </div>
        ))}
        {images.length>1&&<>
          <button onClick={()=>setCur(c=>(c-1+images.length)%images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-pink-500/60 transition-colors">‹</button>
          <button onClick={()=>setCur(c=>(c+1)%images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-pink-500/60 transition-colors">›</button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_,i)=><button key={i} onClick={()=>setCur(i)} className={`h-1.5 rounded-full transition-all ${i===cur?'bg-pink-400 w-5':'bg-white/50 w-1.5'}`}/>)}
          </div>
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/30 text-white text-[10px]">{cur+1}/{images.length}</div>
        </>}
      </div>
      <div className="flex gap-2 flex-wrap">
        {images.map((img,i)=>(
          <div key={i} className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${i===cur?'border-pink-500 scale-105':'border-pink-200 hover:border-pink-400'}`} onClick={()=>setCur(i)}>
            <img src={img} alt="" className="w-full h-full object-cover"/>
            <button onClick={e=>{e.stopPropagation();onRemove(i)}} className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center hover:bg-red-600 font-bold">✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}

type Tab='overview'|'posts'|'projects'|'skills'|'about'|'messages'

const TABS=[
  {id:'overview' as Tab,icon:'📊',label:'Genel Bakış'},
  {id:'posts'    as Tab,icon:'✍️',label:'Blog Yazıları'},
  {id:'projects' as Tab,icon:'📦',label:'Projeler'},
  {id:'skills'   as Tab,icon:'💻',label:'Beceriler'},
  {id:'about'    as Tab,icon:'👤',label:'Hakkımda'},
  {id:'messages' as Tab,icon:'📨',label:'Mesajlar'},
]

const COLOR_OPTIONS_P:ProjectColor[]=['pink','purple','green','blue','orange']
const COLOR_OPTIONS_S:SkillColor[]=['pink','purple','green','blue']
const COLOR_LABELS:Record<string,string>={pink:'🌸 Pembe',purple:'💜 Mor',green:'🌿 Yeşil',blue:'🩵 Mavi',orange:'🍊 Turuncu'}

const CAT_LABELS:Record<string,string>={teknik:'💻 Teknik',kariyer:'🚀 Kariyer',proje:'📦 Proje',kisisel:'💭 Kişisel'}
const CAT_COLORS:Record<string,string>={teknik:'bg-blue-100 text-blue-700',kariyer:'bg-green-100 text-green-700',proje:'bg-purple-100 text-purple-700',kisisel:'bg-pink-100 text-pink-700'}
const ORG_COLORS=[{label:'Pembe',val:'#ec4899'},{label:'Mor',val:'#a855f7'},{label:'Yeşil',val:'#10b981'},{label:'Mavi',val:'#3b82f6'}]

/* ══════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  return <Suspense fallback={null}><Dashboard/></Suspense>
}

function Dashboard() {
  const router=useRouter()
  const searchParams=useSearchParams()
  const [tab,setTab]=useState<Tab>('overview')

  const [posts,setPosts]=useState<Post[]>([])
  const [projects,setProjects]=useState<Project[]>([])
  const [skills,setSkills]=useState<SkillCat[]>([])
  const [about,setAbout]=useState<AboutData>(DEFAULT_ABOUT)
  const [exp,setExp]=useState<ExpItem[]>([])
  const [messages,setMessages]=useState<Message[]>([])
  const [replyMsg,setReplyMsg]=useState<Message|null>(null)
  const [replyText,setReplyText]=useState('')
  const [replySending,setReplySending]=useState(false)
  const [replyError,setReplyError]=useState('')

  const [postModal,setPostModal]=useState(false)
  const [projModal,setProjModal]=useState(false)
  const [expModal,setExpModal]=useState(false)

  const [editingPost,setEditingPost]=useState<Post|null>(null)
  const [editingProj,setEditingProj]=useState<Project|null>(null)
  const [editingExp,setEditingExp]=useState<ExpItem|null>(null)

  const [postForm,setPostForm]=useState<Omit<Post,'id'|'date'>>({title:'',excerpt:'',content:'',category:'teknik',published:false,emoji:'📝',images:[]})
  const [projForm,setProjForm]=useState<Omit<Project,'id'>>({icon:'🚀',title:'',desc:'',tech:[],images:[],color:'pink',link:''})
  const [expForm,setExpForm]=useState<Omit<ExpItem,'id'>>({icon:'💼',title:'',org:'',orgColor:'#ec4899',badge:'',desc:'',sub:''})

  const [search,setSearch]=useState('')
  const [techInput,setTechInput]=useState('')
  const [skillInput,setSkillInput]=useState<Record<string,string>>({})

  const postImgUp=useImageUpload(postForm.images,4,imgs=>setPostForm(p=>({...p,images:[...p.images,...imgs].slice(0,4)})))
  const projImgUp=useImageUpload(projForm.images,4,imgs=>setProjForm(p=>({...p,images:[...p.images,...imgs].slice(0,4)})))

  useEffect(()=>{
    if(localStorage.getItem('elif-admin')!=='true'){router.replace('/admin');return}
    setPosts(loadLS('elif-posts',SEED_POSTS).map((p:Post)=>({...p,images:p.images??[]})))
    setProjects(loadLS('elif-projects',DEFAULT_PROJECTS).map((p:Project)=>({...p,images:p.images??[]})))
    setSkills(loadLS('elif-skills',DEFAULT_SKILLS))
    setAbout(loadLS('elif-about',DEFAULT_ABOUT))
    setExp(loadLS('elif-exp',DEFAULT_EXP))
    setMessages(loadLS('elif-messages',[]))
    const t=searchParams.get('tab') as Tab|null
    if(t&&TABS.find(x=>x.id===t))setTab(t)
  },[router,searchParams])

  const logout=()=>{localStorage.removeItem('elif-admin');router.push('/admin')}

  /* ── POST CRUD ── */
  const openNewPost=()=>{setEditingPost(null);setPostForm({title:'',excerpt:'',content:'',category:'teknik',published:false,emoji:'📝',images:[]});setPostModal(true)}
  const openEditPost=(p:Post)=>{setEditingPost(p);setPostForm({title:p.title,excerpt:p.excerpt,content:p.content,category:p.category,published:p.published,emoji:p.emoji,images:p.images});setPostModal(true)}
  const savePost=()=>{
    if(!postForm.title.trim())return
    const updated=editingPost?posts.map(p=>p.id===editingPost.id?{...p,...postForm}:p):[{...postForm,id:Date.now().toString(),date:new Date().toISOString().split('T')[0]},...posts]
    setPosts(updated);saveLS('elif-posts',updated);setPostModal(false)
  }
  const deletePost=(id:string)=>{if(!confirm('Silinsin mi?'))return;const u=posts.filter(p=>p.id!==id);setPosts(u);saveLS('elif-posts',u)}
  const togglePost=(id:string)=>{const u=posts.map(p=>p.id===id?{...p,published:!p.published}:p);setPosts(u);saveLS('elif-posts',u)}

  /* ── PROJECT CRUD ── */
  const openNewProj=()=>{setEditingProj(null);setProjForm({icon:'🚀',title:'',desc:'',tech:[],images:[],color:'pink',link:''});setTechInput('');setProjModal(true)}
  const openEditProj=(p:Project)=>{setEditingProj(p);setProjForm({icon:p.icon,title:p.title,desc:p.desc,tech:[...p.tech],images:[...p.images],color:p.color,link:p.link});setTechInput('');setProjModal(true)}
  const saveProj=()=>{
    if(!projForm.title.trim())return
    const updated=editingProj?projects.map(p=>p.id===editingProj.id?{...p,...projForm}:p):[...projects,{...projForm,id:Date.now().toString()}]
    setProjects(updated);saveLS('elif-projects',updated);setProjModal(false)
  }
  const deleteProj=(id:string)=>{if(!confirm('Silinsin mi?'))return;const u=projects.filter(p=>p.id!==id);setProjects(u);saveLS('elif-projects',u)}
  const addTech=()=>{const t=techInput.trim();if(!t||projForm.tech.includes(t))return;setProjForm(p=>({...p,tech:[...p.tech,t]}));setTechInput('')}
  const removeTech=(t:string)=>setProjForm(p=>({...p,tech:p.tech.filter(x=>x!==t)}))

  /* ── SKILL CRUD ── */
  const addSkillItem=(catId:string)=>{const v=skillInput[catId]?.trim();if(!v)return;const u=skills.map(s=>s.id===catId?{...s,items:[...s.items,v]}:s);setSkills(u);saveLS('elif-skills',u);setSkillInput(p=>({...p,[catId]:''}));}
  const removeSkillItem=(catId:string,item:string)=>{const u=skills.map(s=>s.id===catId?{...s,items:s.items.filter(x=>x!==item)}:s);setSkills(u);saveLS('elif-skills',u)}
  const addSkillCat=()=>{const n:SkillCat={id:Date.now().toString(),title:'Yeni Kategori',items:[],color:'blue'};const u=[...skills,n];setSkills(u);saveLS('elif-skills',u)}
  const deleteSkillCat=(id:string)=>{if(!confirm('Silinsin mi?'))return;const u=skills.filter(s=>s.id!==id);setSkills(u);saveLS('elif-skills',u)}
  const updateSkillCat=(id:string,patch:Partial<SkillCat>)=>{const u=skills.map(s=>s.id===id?{...s,...patch}:s);setSkills(u);saveLS('elif-skills',u)}

  /* ── ABOUT ── */
  const saveAbout=(a:AboutData)=>{setAbout(a);saveLS('elif-about',a)}
  const updatePara=(i:number,v:string)=>{const p=[...about.paragraphs];p[i]=v;saveAbout({paragraphs:p})}
  const addPara=()=>saveAbout({paragraphs:[...about.paragraphs,'']})
  const removePara=(i:number)=>saveAbout({paragraphs:about.paragraphs.filter((_,j)=>j!==i)})

  /* ── EXP CRUD ── */
  const openNewExp=()=>{setEditingExp(null);setExpForm({icon:'💼',title:'',org:'',orgColor:'#ec4899',badge:'',desc:'',sub:''});setExpModal(true)}
  const openEditExp=(e:ExpItem)=>{setEditingExp(e);setExpForm({icon:e.icon,title:e.title,org:e.org,orgColor:e.orgColor,badge:e.badge,desc:e.desc,sub:e.sub});setExpModal(true)}
  const saveExp=()=>{
    if(!expForm.title.trim())return
    const updated=editingExp?exp.map(e=>e.id===editingExp.id?{...e,...expForm}:e):[...exp,{...expForm,id:Date.now().toString()}]
    setExp(updated);saveLS('elif-exp',updated);setExpModal(false)
  }
  const deleteExp=(id:string)=>{if(!confirm('Silinsin mi?'))return;const u=exp.filter(e=>e.id!==id);setExp(u);saveLS('elif-exp',u)}

  const unreadCount=messages.filter(m=>!m.read).length

  /* ── MESSAGES CRUD ── */
  const markRead=(id:string)=>{const u=messages.map(m=>m.id===id?{...m,read:true}:m);setMessages(u);saveLS('elif-messages',u)}
  const deleteMsg=(id:string)=>{if(!confirm('Silinsin mi?'))return;const u=messages.filter(m=>m.id!==id);setMessages(u);saveLS('elif-messages',u)}
  const sendReply=async()=>{
    if(!replyMsg||!replyText.trim())return
    setReplySending(true);setReplyError('')
    try{
      const res=await fetch('/api/send-reply',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          to:replyMsg.email,
          name:replyMsg.name,
          replyContent:`Merhaba ${replyMsg.name},\n\n${replyText}\n\n—\nElif Akmeşe`,
        }),
      })
      if(!res.ok){const d=await res.json().catch(()=>({error:'Sunucu hatası'}));throw new Error(d.error||'Gönderim başarısız')}
      markRead(replyMsg.id)
      setReplyMsg(null);setReplyText('')
    }catch(e){setReplyError((e as Error).message||'Hata oluştu')}
    finally{setReplySending(false)}
  }

  const stats={posts:posts.length,published:posts.filter(p=>p.published).length,projects:projects.length}

  return (
    <div className="min-h-screen flex" style={{background:'linear-gradient(135deg,#fdf0fa,#f5e6ff)'}}>

      {/* ── SIDEBAR ── */}
      <aside className="w-64 shrink-0 hidden md:flex flex-col bg-white/80 backdrop-blur border-r border-pink-100 shadow-sm">
        <div className="p-6 border-b border-pink-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-fuchsia-600 flex items-center justify-center text-xl shadow-md">🌸</div>
            <div><p className="text-xs text-[#7c4d99]">Admin Panel</p><p className="text-sm font-bold text-[#1a0028]">Elif Akmeşe</p></div>
          </div>
        </div>
        <nav className="p-4 flex-1 space-y-1">
          {TABS.map(item=>(
            <button key={item.id} onClick={()=>setTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${tab===item.id?'bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white shadow-md shadow-pink-200':'text-[#7c4d99] hover:bg-pink-50'}`}>
              <span>{item.icon}</span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.id==='messages'&&unreadCount>0&&(
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-pink-100 space-y-1">
          <a href="/" target="_blank" className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-[#7c4d99] hover:bg-pink-50 transition-colors">🌐 Portfolyoyu Gör</a>
          <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-50 transition-colors">🚪 Çıkış Yap</button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white/80 backdrop-blur border-b border-pink-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div>
            <h1 className="text-xl font-black text-[#1a0028]">{TABS.find(t=>t.id===tab)?.icon} {TABS.find(t=>t.id===tab)?.label}</h1>
            <p className="text-xs text-[#7c4d99] mt-0.5">{new Date().toLocaleDateString('tr-TR',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
          </div>
          <div className="flex gap-2">
            {tab==='posts'    &&<button onClick={openNewPost} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 hover:scale-105 transition-all shadow-md shadow-pink-200">+ Yeni Yazı</button>}
            {tab==='projects' &&<button onClick={openNewProj} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 hover:scale-105 transition-all shadow-md shadow-pink-200">+ Yeni Proje</button>}
            {tab==='skills'   &&<button onClick={addSkillCat} className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 hover:scale-105 transition-all shadow-md shadow-pink-200">+ Kategori</button>}
            {tab==='about'    &&<button onClick={openNewExp}  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-90 hover:scale-105 transition-all shadow-md">+ Deneyim</button>}
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">

          {/* ══ OVERVIEW ══ */}
          {tab==='overview'&&(
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {[
                  {label:'Blog Yazısı',value:stats.posts,      icon:'📝',grad:'from-pink-400 to-rose-500'},
                  {label:'Yayında',    value:stats.published,  icon:'✅',grad:'from-emerald-400 to-teal-500'},
                  {label:'Proje',      value:stats.projects,   icon:'📦',grad:'from-purple-400 to-violet-500'},
                  {label:'Yeni Mesaj', value:unreadCount,      icon:'📨',grad:'from-sky-400 to-blue-500'},
                ].map(s=>(
                  <div key={s.label} className="bg-white/90 rounded-2xl p-6 border border-pink-100 shadow-sm flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.grad} flex items-center justify-center text-2xl shadow-md`}>{s.icon}</div>
                    <div><p className="text-3xl font-black text-[#1a0028]">{s.value}</p><p className="text-sm text-[#7c4d99]">{s.label}</p></div>
                  </div>
                ))}
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1a0028] mb-4">Bölümlere Git</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {TABS.slice(1).map(t=>(
                    <button key={t.id} onClick={()=>setTab(t.id)}
                      className="bg-white/90 rounded-2xl p-5 border border-pink-100 shadow-sm hover:border-pink-300 hover:shadow-md hover:-translate-y-0.5 transition-all text-center">
                      <div className="text-3xl mb-2">{t.icon}</div>
                      <p className="text-sm font-semibold text-[#1a0028]">{t.label}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1a0028] mb-4">Son Yazılar</h2>
                <div className="space-y-3">
                  {posts.slice(0,4).map(p=>(
                    <div key={p.id} className="bg-white/90 rounded-2xl p-4 border border-pink-100 flex items-center gap-4">
                      {p.images.length>0?<MiniSlider images={p.images}/>:<span className="text-2xl w-14 h-14 flex items-center justify-center shrink-0 bg-pink-50 rounded-xl">{p.emoji}</span>}
                      <div className="flex-1 min-w-0"><p className="font-semibold text-[#1a0028] truncate">{p.title}</p><p className="text-xs text-[#7c4d99] mt-0.5">{p.date}</p></div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${p.published?'bg-emerald-100 text-emerald-700':'bg-gray-100 text-gray-500'}`}>{p.published?'Yayında':'Taslak'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ POSTS ══ */}
          {tab==='posts'&&(
            <div className="space-y-4">
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Yazı ara..."
                className="w-full pl-5 pr-4 py-3 rounded-2xl bg-white/90 border border-pink-200 text-[#1a0028] placeholder-pink-300 focus:outline-none focus:border-pink-400 transition-all"/>
              {posts.filter(p=>p.title.toLowerCase().includes(search.toLowerCase())).map(p=>(
                <div key={p.id} className="bg-white/90 rounded-2xl p-5 border border-pink-100 hover:border-pink-200 transition-all">
                  <div className="flex items-start gap-4">
                    {p.images.length>0?<MiniSlider images={p.images}/>:<span className="text-2xl w-14 h-14 flex items-center justify-center shrink-0 bg-pink-50 rounded-xl">{p.emoji}</span>}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-bold text-[#1a0028] truncate">{p.title}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${CAT_COLORS[p.category]??''}`}>{CAT_LABELS[p.category]??p.category}</span>
                        {p.images.length>0&&<span className="px-2 py-0.5 rounded-full text-xs bg-pink-50 text-pink-500">📷 {p.images.length}</span>}
                      </div>
                      <p className="text-sm text-[#7c4d99] line-clamp-1">{p.excerpt}</p>
                      <p className="text-xs text-pink-300 mt-1">{p.date}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={()=>togglePost(p.id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105 ${p.published?'bg-emerald-100 text-emerald-700 hover:bg-emerald-200':'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>{p.published?'✅ Yayında':'📋 Taslak'}</button>
                      <button onClick={()=>openEditPost(p)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-pink-100 text-pink-600 hover:bg-pink-200 transition-all hover:scale-105">✏️</button>
                      <button onClick={()=>deletePost(p.id)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-500 hover:bg-red-200 transition-all hover:scale-105">🗑️</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ══ PROJECTS ══ */}
          {tab==='projects'&&(
            <div className="space-y-4">
              {projects.map(p=>{
                const th=PROJECT_THEMES[p.color]
                return(
                  <div key={p.id} className={`bg-white/90 rounded-2xl p-5 border hover:shadow-md transition-all ${th.border}`}>
                    <div className="flex items-start gap-4">
                      {p.images.length>0?(
                        <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 border border-pink-200">
                          <ImageSlider images={p.images}/>
                        </div>
                      ):(
                        <div className={`w-20 h-16 rounded-xl flex items-center justify-center text-3xl shrink-0 bg-gradient-to-br ${th.grad} border ${th.border}`}>{p.icon}</div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-[#1a0028] truncate">{p.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${th.tag}`}>{COLOR_LABELS[p.color]}</span>
                          {p.images.length>0&&<span className="px-2 py-0.5 rounded-full text-xs bg-pink-50 text-pink-500">📷 {p.images.length}</span>}
                        </div>
                        <p className="text-sm text-[#7c4d99] line-clamp-1">{p.desc}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {p.tech.map(t=><span key={t} className={`px-2 py-0.5 rounded text-xs ${th.tag}`}>{t}</span>)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button onClick={()=>openEditProj(p)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-pink-100 text-pink-600 hover:bg-pink-200 transition-all hover:scale-105">✏️ Düzenle</button>
                        <button onClick={()=>deleteProj(p.id)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-500 hover:bg-red-200 transition-all hover:scale-105">🗑️</button>
                      </div>
                    </div>
                  </div>
                )
              })}
              {projects.length===0&&<div className="text-center py-16 text-[#b08acc]"><div className="text-5xl mb-3">📦</div><p>Henüz proje yok</p><button onClick={openNewProj} className="mt-3 text-pink-500 hover:underline text-sm">İlk projeyi ekle →</button></div>}
            </div>
          )}

          {/* ══ SKILLS ══ */}
          {tab==='skills'&&(
            <div className="space-y-5">
              {skills.map(cat=>{
                const th=SKILL_THEMES[cat.color]
                return(
                  <div key={cat.id} className={`bg-white/90 rounded-2xl p-6 border ${th.border} shadow-sm`}>
                    <div className="flex items-center gap-3 mb-4">
                      <input value={cat.title} onChange={e=>updateSkillCat(cat.id,{title:e.target.value})}
                        className="flex-1 font-bold text-[#1a0028] text-base bg-transparent border-b-2 border-pink-200 focus:border-pink-400 focus:outline-none pb-1"/>
                      <select value={cat.color} onChange={e=>updateSkillCat(cat.id,{color:e.target.value as SkillColor})}
                        className="px-3 py-1.5 rounded-xl bg-pink-50 border border-pink-200 text-sm text-[#1a0028] focus:outline-none">
                        {COLOR_OPTIONS_S.map(c=><option key={c} value={c}>{COLOR_LABELS[c]}</option>)}
                      </select>
                      <button onClick={()=>deleteSkillCat(cat.id)} className="w-8 h-8 rounded-xl bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center text-sm transition-colors">🗑️</button>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {cat.items.map(item=>(
                        <span key={item} className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-sm font-medium ${th.tag}`}>
                          {item}
                          <button onClick={()=>removeSkillItem(cat.id,item)} className="w-4 h-4 rounded-full bg-current/20 flex items-center justify-center text-[10px] hover:bg-red-400 hover:text-white transition-colors">✕</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input value={skillInput[cat.id]??''} onChange={e=>setSkillInput(p=>({...p,[cat.id]:e.target.value}))}
                        onKeyDown={e=>{if(e.key==='Enter')addSkillItem(cat.id)}}
                        placeholder="Yeni beceri ekle..."
                        className="flex-1 px-4 py-2 rounded-xl bg-pink-50 border border-pink-200 text-sm text-[#1a0028] placeholder-pink-300 focus:outline-none focus:border-pink-400 transition-all"/>
                      <button onClick={()=>addSkillItem(cat.id)} className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white hover:opacity-90 transition-all">+ Ekle</button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* ══ ABOUT ══ */}
          {tab==='about'&&(
            <div className="space-y-8">
              <div className="bg-white/90 rounded-2xl p-6 border border-pink-100 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-[#1a0028] text-base">📝 Hakkımda Metni</h2>
                  <button onClick={addPara} className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-pink-100 text-pink-600 hover:bg-pink-200 transition-all">+ Paragraf</button>
                </div>
                <div className="space-y-3">
                  {about.paragraphs.map((p,i)=>(
                    <div key={i} className="flex gap-2 items-start">
                      <textarea value={p} onChange={e=>updatePara(i,e.target.value)} rows={3}
                        className="flex-1 px-4 py-3 rounded-xl bg-pink-50 border border-pink-200 text-sm text-[#1a0028] focus:outline-none focus:border-pink-400 resize-none transition-all"
                        placeholder="**kalın** için çift yıldız kullan..."/>
                      <button onClick={()=>removePara(i)} className="w-8 h-8 mt-0.5 rounded-xl bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center text-xs shrink-0 transition-colors">🗑️</button>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#b08acc] mt-3">💡 **kelime** yazarak kalın/renkli metin oluşturabilirsiniz.</p>
              </div>

              <div className="bg-white/90 rounded-2xl p-6 border border-pink-100 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-[#1a0028] text-base">📅 Deneyim & Eğitim</h2>
                  <button onClick={openNewExp} className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-pink-100 text-pink-600 hover:bg-pink-200 transition-all">+ Ekle</button>
                </div>
                <div className="space-y-3">
                  {exp.map(e=>(
                    <div key={e.id} className="flex items-start gap-4 p-4 rounded-2xl border border-pink-100 bg-pink-50/40">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{background:`${e.orgColor}22`,border:`1.5px solid ${e.orgColor}44`}}>{e.icon}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[#1a0028] truncate">{e.title}</p>
                        <p className="text-sm font-semibold" style={{color:e.orgColor}}>{e.org}</p>
                        <p className="text-xs text-[#b08acc]">{e.badge}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={()=>openEditExp(e)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-pink-100 text-pink-600 hover:bg-pink-200 transition-all">✏️</button>
                        <button onClick={()=>deleteExp(e.id)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 text-red-500 hover:bg-red-200 transition-all">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ MESSAGES ══ */}
          {tab==='messages'&&(
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-white/90 rounded-2xl px-6 py-4 border border-pink-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-fuchsia-600 flex items-center justify-center text-xl shadow-md">📨</div>
                  <div>
                    <p className="font-bold text-[#1a0028]">Gelen Kutusu</p>
                    <p className="text-xs text-[#7c4d99]">{messages.length} mesaj · {unreadCount} okunmamış</p>
                  </div>
                </div>
                {unreadCount>0&&(
                  <button onClick={()=>{const u=messages.map(m=>({...m,read:true}));setMessages(u);saveLS('elif-messages',u)}}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-pink-50 text-pink-600 border border-pink-200 hover:bg-pink-100 transition-all">
                    ✅ Tümünü Okundu İşaretle
                  </button>
                )}
              </div>

              {messages.length===0?(
                <div className="flex flex-col items-center justify-center py-24 bg-white/90 rounded-2xl border border-pink-100">
                  <div className="text-6xl mb-4">📭</div>
                  <p className="font-bold text-[#1a0028] text-lg">Henüz mesaj yok</p>
                  <p className="text-sm text-[#7c4d99] mt-2">İletişim formundan gelen mesajlar burada görünür.</p>
                </div>
              ):(
                messages.map(m=>(
                  <div key={m.id}
                    className={`bg-white/95 rounded-2xl border transition-all ${m.read?'border-pink-100':'border-l-4 border-l-pink-500 border-pink-200 shadow-md shadow-pink-50'}`}>
                    <div className="flex items-start gap-4 p-5" onClick={()=>!m.read&&markRead(m.id)} style={{cursor:m.read?'default':'pointer'}}>
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center text-lg font-black shrink-0 ${m.read?'bg-pink-50 text-pink-300':'bg-gradient-to-br from-pink-500 to-fuchsia-600 text-white shadow-md'}`}>
                        {m.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="font-bold text-[#1a0028]">{m.name}</span>
                          {!m.read&&<span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500 text-white tracking-wide">YENİ</span>}
                          <span className="text-xs text-[#b08acc] ml-auto">{new Date(m.date).toLocaleString('tr-TR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
                        </div>
                        <a href={`mailto:${m.email}`} className="text-xs text-fuchsia-500 hover:text-fuchsia-700 transition-colors">{m.email}</a>
                      </div>
                    </div>
                    <div className="px-5 pb-4 pl-20">
                      <p className="text-sm text-[#3d1a5c] leading-relaxed whitespace-pre-wrap bg-pink-50/60 rounded-xl p-4 border border-pink-100">{m.message}</p>
                    </div>
                    <div className="flex items-center gap-2 px-5 pb-5 pl-20">
                      <button onClick={()=>{markRead(m.id);setReplyMsg(m);setReplyText('');setReplyError('')}}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 shadow-sm shadow-pink-200 transition-all hover:scale-105">
                        ↩ Yanıtla
                      </button>
                      {m.read?(
                        <button onClick={()=>{const u=messages.map(x=>x.id===m.id?{...x,read:false}:x);setMessages(u);saveLS('elif-messages',u)}}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-pink-200 text-[#7c4d99] hover:border-pink-400 transition-all">
                          Okunmadı İşaretle
                        </button>
                      ):(
                        <button onClick={()=>markRead(m.id)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-pink-200 text-[#7c4d99] hover:border-pink-400 transition-all">
                          ✓ Okundu
                        </button>
                      )}
                      <button onClick={()=>deleteMsg(m.id)}
                        className="ml-auto px-3 py-2 rounded-xl text-xs font-semibold bg-red-50 text-red-400 hover:bg-red-100 border border-red-100 transition-all">
                        🗑️ Sil
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </main>
      </div>

      {/* ══ POST MODAL ══ */}
      {postModal&&(
        <Modal title={editingPost?'✏️ Yazıyı Düzenle':'✨ Yeni Yazı'} onClose={()=>setPostModal(false)} onSave={savePost} saveLabel={editingPost?'✅ Güncelle':'✨ Kaydet'}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#4a1066]">Görseller ({postForm.images.length}/4)</label>
              {postForm.images.length<4&&<button type="button" onClick={postImgUp.pick} disabled={postImgUp.loading} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white hover:opacity-90 transition-all disabled:opacity-60">{postImgUp.loading?'Yükleniyor...':'📷 Görsel Ekle'}</button>}
            </div>
            <input ref={postImgUp.ref} type="file" accept="image/*" multiple className="hidden" onChange={postImgUp.handle}/>
            {postForm.images.length>0
              ?<PreviewSlider images={postForm.images} onRemove={i=>setPostForm(p=>({...p,images:p.images.filter((_,j)=>j!==i)}))}/>
              :<button onClick={postImgUp.pick} className="w-full h-32 rounded-2xl border-2 border-dashed border-pink-300 flex flex-col items-center justify-center text-pink-400 hover:border-pink-500 hover:bg-pink-50 transition-all gap-2"><span className="text-3xl">🖼️</span><span className="text-xs">Görsel yükle (max 4)</span></button>
            }
          </div>
          <FieldRow>
            <Field label="Emoji"><input value={postForm.emoji} onChange={e=>setPostForm({...postForm,emoji:e.target.value})} className={inp+' text-center text-2xl w-16'}/></Field>
            <Field label="Başlık" grow><input value={postForm.title} onChange={e=>setPostForm({...postForm,title:e.target.value})} placeholder="Yazı başlığı..." className={inp}/></Field>
          </FieldRow>
          <Field label="Özet"><input value={postForm.excerpt} onChange={e=>setPostForm({...postForm,excerpt:e.target.value})} placeholder="Kısa açıklama..." className={inp}/></Field>
          <Field label="İçerik"><textarea value={postForm.content} onChange={e=>setPostForm({...postForm,content:e.target.value})} rows={5} placeholder="Yazınızı buraya yazın..." className={inp+' resize-none'}/></Field>
          <FieldRow>
            <Field label="Kategori" grow><select value={postForm.category} onChange={e=>setPostForm({...postForm,category:e.target.value})} className={inp}>{Object.entries(CAT_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></Field>
            <Field label="Durum"><Toggle on={postForm.published} onToggle={()=>setPostForm(p=>({...p,published:!p.published}))} label={postForm.published?'Yayında':'Taslak'}/></Field>
          </FieldRow>
        </Modal>
      )}

      {/* ══ PROJECT MODAL ══ */}
      {projModal&&(
        <Modal title={editingProj?'✏️ Projeyi Düzenle':'📦 Yeni Proje'} onClose={()=>setProjModal(false)} onSave={saveProj} saveLabel={editingProj?'✅ Güncelle':'✨ Kaydet'}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#4a1066]">Görseller ({projForm.images.length}/4)</label>
              {projForm.images.length<4&&<button type="button" onClick={projImgUp.pick} disabled={projImgUp.loading} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white hover:opacity-90 transition-all disabled:opacity-60">{projImgUp.loading?'Yükleniyor...':'📷 Görsel Ekle'}</button>}
            </div>
            <input ref={projImgUp.ref} type="file" accept="image/*" multiple className="hidden" onChange={projImgUp.handle}/>
            {projForm.images.length>0
              ?<PreviewSlider images={projForm.images} onRemove={i=>setProjForm(p=>({...p,images:p.images.filter((_,j)=>j!==i)}))}/>
              :<button onClick={projImgUp.pick} className="w-full h-32 rounded-2xl border-2 border-dashed border-pink-300 flex flex-col items-center justify-center text-pink-400 hover:border-pink-500 hover:bg-pink-50 transition-all gap-2"><span className="text-3xl">🖼️</span><span className="text-xs">Görsel yükle (max 4)</span></button>
            }
          </div>
          <Field label="Renk Teması">
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS_P.map(c=>{
                const th=PROJECT_THEMES[c]
                return <button key={c} type="button" onClick={()=>setProjForm(p=>({...p,color:c}))} className={`px-3 py-1.5 rounded-xl text-xs font-medium border-2 transition-all ${th.tag} ${projForm.color===c?'border-pink-500 scale-105':'border-transparent hover:border-pink-300'}`}>{COLOR_LABELS[c]}</button>
              })}
            </div>
          </Field>
          <FieldRow>
            <Field label="İkon"><input value={projForm.icon} onChange={e=>setProjForm({...projForm,icon:e.target.value})} className={inp+' text-center text-2xl w-16'}/></Field>
            <Field label="Başlık" grow><input value={projForm.title} onChange={e=>setProjForm({...projForm,title:e.target.value})} placeholder="Proje adı..." className={inp}/></Field>
          </FieldRow>
          <Field label="Açıklama"><textarea value={projForm.desc} onChange={e=>setProjForm({...projForm,desc:e.target.value})} rows={3} placeholder="Proje açıklaması..." className={inp+' resize-none'}/></Field>
          <Field label="Teknolojiler">
            <div className="flex flex-wrap gap-2 mb-2">
              {projForm.tech.map(t=>(
                <span key={t} className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-xs font-medium ${PROJECT_THEMES[projForm.color].tag}`}>
                  {t}<button type="button" onClick={()=>removeTech(t)} className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-red-400 hover:text-white transition-colors">✕</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={techInput} onChange={e=>setTechInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addTech()}}} placeholder="Teknoloji ekle + Enter..." className={inp}/>
              <button type="button" onClick={addTech} className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white hover:opacity-90">+</button>
            </div>
          </Field>
          <Field label="Link (opsiyonel)"><input value={projForm.link} onChange={e=>setProjForm({...projForm,link:e.target.value})} placeholder="https://..." className={inp}/></Field>
        </Modal>
      )}

      {/* ══ EXP MODAL ══ */}
      {expModal&&(
        <Modal title={editingExp?'✏️ Deneyimi Düzenle':'📅 Yeni Deneyim'} onClose={()=>setExpModal(false)} onSave={saveExp} saveLabel={editingExp?'✅ Güncelle':'✨ Kaydet'}>
          <FieldRow>
            <Field label="İkon"><input value={expForm.icon} onChange={e=>setExpForm({...expForm,icon:e.target.value})} className={inp+' text-center text-2xl w-16'}/></Field>
            <Field label="Başlık" grow><input value={expForm.title} onChange={e=>setExpForm({...expForm,title:e.target.value})} placeholder="Pozisyon / Derece..." className={inp}/></Field>
          </FieldRow>
          <Field label="Kurum"><input value={expForm.org} onChange={e=>setExpForm({...expForm,org:e.target.value})} placeholder="Şirket / Üniversite..." className={inp}/></Field>
          <Field label="Alt Başlık (opsiyonel)"><input value={expForm.sub} onChange={e=>setExpForm({...expForm,sub:e.target.value})} placeholder="Fakülte / Departman..." className={inp}/></Field>
          <FieldRow>
            <Field label="Tarih Aralığı" grow><input value={expForm.badge} onChange={e=>setExpForm({...expForm,badge:e.target.value})} placeholder="Oca 2024 – Devam" className={inp}/></Field>
            <Field label="Renk">
              <div className="flex gap-2">
                {ORG_COLORS.map(c=>(
                  <button key={c.val} type="button" onClick={()=>setExpForm({...expForm,orgColor:c.val})}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${expForm.orgColor===c.val?'border-gray-800 scale-110':'border-transparent hover:scale-105'}`}
                    style={{background:c.val}} title={c.label}/>
                ))}
              </div>
            </Field>
          </FieldRow>
          <Field label="Açıklama"><textarea value={expForm.desc} onChange={e=>setExpForm({...expForm,desc:e.target.value})} rows={3} placeholder="Görev ve sorumluluklar..." className={inp+' resize-none'}/></Field>
        </Modal>
      )}

      {/* ══ REPLY MODAL ══ */}
      {replyMsg&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={()=>setReplyMsg(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"/>
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-pink-100 overflow-hidden" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-pink-100 bg-gradient-to-r from-pink-50 to-fuchsia-50">
              <div>
                <p className="font-bold text-[#1a0028] text-sm">↩️ Yanıtla</p>
                <p className="text-xs text-[#7c4d99]">Kime: {replyMsg.name} &lt;{replyMsg.email}&gt;</p>
              </div>
              <button onClick={()=>setReplyMsg(null)} className="w-8 h-8 rounded-full bg-pink-100 text-[#7c4d99] hover:bg-pink-200 flex items-center justify-center text-sm font-bold">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-pink-50 rounded-2xl p-4 text-xs text-[#7c4d99] italic border border-pink-100">
                <p className="font-semibold text-[#4a1066] mb-1">Orijinal mesaj:</p>
                {replyMsg.message}
              </div>
              <textarea value={replyText} onChange={e=>setReplyText(e.target.value)} rows={5}
                placeholder="Yanıtınızı yazın..."
                className="w-full px-4 py-3 rounded-2xl bg-pink-50 border border-pink-200 text-[#1a0028] placeholder-pink-300 focus:outline-none focus:border-pink-400 transition-all text-sm resize-none"/>
              {replyError&&<p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {replyError}</p>}
              <div className="flex gap-3">
                <button onClick={sendReply} disabled={!replyText.trim()||replySending}
                  className="flex-1 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 transition-all disabled:opacity-50 text-sm flex items-center justify-center gap-2">
                  {replySending?<><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>Gönderiliyor...</>:'📤 Gönder'}
                </button>
                <button onClick={()=>{setReplyMsg(null);setReplyError('')}}
                  className="px-5 py-3 rounded-2xl text-sm font-semibold bg-pink-50 text-[#7c4d99] hover:bg-pink-100 border border-pink-200 transition-all">
                  İptal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ══ Shared form UI components ══ */
const inp='w-full px-4 py-3 rounded-xl bg-pink-50 border border-pink-200 text-[#1a0028] placeholder-pink-300 focus:outline-none focus:border-pink-400 transition-all text-sm'

function Modal({title,children,onClose,onSave,saveLabel}:{title:string;children:React.ReactNode;onClose:()=>void;onSave:()=>void;saveLabel:string}) {
  return(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:'rgba(26,0,40,0.55)',backdropFilter:'blur(10px)'}}>
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white rounded-t-3xl px-8 pt-6 pb-4 border-b border-pink-100 flex items-center justify-between z-10">
          <h2 className="text-xl font-black text-[#1a0028]">{title}</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-pink-50 text-pink-400 hover:bg-pink-100 flex items-center justify-center font-bold">✕</button>
        </div>
        <div className="p-8 space-y-4">{children}</div>
        <div className="px-8 pb-8 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-2xl font-semibold border border-pink-200 text-[#7c4d99] hover:bg-pink-50">İptal</button>
          <button onClick={onSave} className="flex-1 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:opacity-90 shadow-md shadow-pink-200">{saveLabel}</button>
        </div>
      </div>
    </div>
  )
}

function Field({label,children,grow}:{label:string;children:React.ReactNode;grow?:boolean}) {
  return(
    <div className={grow?'flex-1':''}>
      <label className="block text-xs font-semibold text-[#4a1066] mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function FieldRow({children}:{children:React.ReactNode}) {
  return <div className="flex gap-3 items-end">{children}</div>
}

function Toggle({on,onToggle,label}:{on:boolean;onToggle:()=>void;label:string}) {
  return(
    <div className="flex items-center gap-3 pb-3">
      <button type="button" onClick={onToggle} className={`w-12 h-6 rounded-full transition-all relative ${on?'bg-gradient-to-r from-pink-500 to-fuchsia-600':'bg-gray-200'}`}>
        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${on?'left-6':'left-0.5'}`}/>
      </button>
      <span className="text-sm font-semibold text-[#4a1066] whitespace-nowrap">{label}</span>
    </div>
  )
}

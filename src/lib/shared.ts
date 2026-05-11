/* ══════════ TYPES ══════════ */
export interface Post { id:string; title:string; excerpt:string; content:string; category:string; date:string; published:boolean; emoji:string; images:string[] }
export interface Project { id:string; icon:string; title:string; desc:string; tech:string[]; images:string[]; color:ProjectColor; link:string }
export interface SkillCat { id:string; title:string; items:string[]; color:SkillColor }
export interface ExpItem { id:string; icon:string; title:string; org:string; orgColor:string; badge:string; desc:string; sub:string }
export interface AboutData { paragraphs:string[] }
export type ProjectColor = 'pink'|'purple'|'green'|'blue'|'orange'
export type SkillColor   = 'pink'|'purple'|'green'|'blue'

/* ══════════ THEME MAPS ══════════ */
export const PROJECT_THEMES: Record<ProjectColor,{grad:string;border:string;tag:string}> = {
  pink:   { grad:'from-pink-500/15 to-rose-500/15',    border:'border-pink-500/25',    tag:'bg-pink-500/15 text-pink-600 dark:text-pink-300 border border-pink-400/25' },
  purple: { grad:'from-purple-500/15 to-violet-500/15', border:'border-purple-500/25',  tag:'bg-purple-500/15 text-purple-600 dark:text-purple-300 border border-purple-400/25' },
  green:  { grad:'from-emerald-500/15 to-teal-500/15',  border:'border-emerald-500/25', tag:'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/25' },
  blue:   { grad:'from-sky-500/15 to-blue-500/15',      border:'border-sky-500/25',     tag:'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-400/25' },
  orange: { grad:'from-orange-500/15 to-amber-500/15',  border:'border-orange-500/25',  tag:'bg-orange-500/15 text-orange-600 dark:text-orange-300 border border-orange-400/25' },
}
export const SKILL_THEMES: Record<SkillColor,{grad:string;border:string;tag:string}> = {
  pink:   { grad:'from-pink-600/20 to-rose-600/20',    border:'border-pink-500/25',    tag:'bg-pink-500/20 text-pink-600 dark:text-pink-300 border border-pink-400/30' },
  purple: { grad:'from-purple-600/20 to-violet-600/20', border:'border-purple-500/25',  tag:'bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-400/30' },
  green:  { grad:'from-emerald-600/20 to-teal-600/20',  border:'border-emerald-500/25', tag:'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-400/30' },
  blue:   { grad:'from-sky-600/20 to-blue-600/20',      border:'border-sky-500/25',     tag:'bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-400/30' },
}

/* ══════════ DEFAULTS ══════════ */
export const DEFAULT_PROJECTS: Project[] = [
  { id:'1', icon:'🍴', title:'Tarif Paylaşma Platformu', desc:'Kullanıcıların kendi yemek tariflerini ekleyebildiği, keşfedebildiği ve paylaşabildiği sosyal tarif uygulaması.', tech:['C#','SQL','ASP.NET'], images:[], color:'pink', link:'' },
  { id:'2', icon:'📅', title:'Sınav Programı Sistemi',   desc:'Üniversite vize ve final sınavlarını düzenleyen, çakışmaları otomatik olarak önleyen çizelgeleme sistemi.',          tech:['Next.js','PostgreSQL','TypeScript'], images:[], color:'purple', link:'' },
  { id:'3', icon:'🎮', title:'Kids English Platform',    desc:'Oyun odaklı interaktif aktivitelerle çocuklara eğlenceli bir şekilde İngilizce öğreten eğitim platformu.',           tech:['Next.js','Node.js','SQL'], images:[], color:'green', link:'' },
]
export const DEFAULT_SKILLS: SkillCat[] = [
  { id:'1', title:'Programlama Dilleri', items:['Python','C','C#','JavaScript','TypeScript'], color:'pink' },
  { id:'2', title:'Frontend',            items:['Next.js','React','HTML','CSS','Tailwind CSS'], color:'purple' },
  { id:'3', title:'Backend & Veritabanı',items:['Node.js','SQL','PostgreSQL','RESTful API'], color:'green' },
  { id:'4', title:'Araçlar',             items:['Git','GitHub','Visual Studio','VS Code'], color:'blue' },
]
export const SEED_POSTS: Post[] = [
  { id:'1', emoji:'💡', images:[], title:'SQL ile Veritabanı Tasarımı: Öğrendiklerim', excerpt:'Normalizasyon, indeks optimizasyonu ve sorgu performansı hakkında notlarım.', content:'SQL öğrenirken en çok zorlandığım konu JOIN sorguları ve normalizasyon süreçleri oldu. Doğru indeks kullanımı sorgu sürelerini dramatik biçimde azaltabiliyor.', category:'teknik', date:'2024-03-15', published:true },
  { id:'2', emoji:'🎯', images:[], title:'Staj Deneyimim: Kızıltepe Belediyesi', excerpt:'İlk staj deneyimimin ardından öğrendiklerim ve profesyonel dünyadan ilk izlenimlerim.', content:'Mardin Kızıltepe Belediyesi\'nde geçirdiğim 2 aylık staj sürecinde kurumsal projelerde teknik becerilerimi geliştirdim.', category:'kariyer', date:'2024-09-01', published:true },
  { id:'3', emoji:'🎮', images:[], title:'Kids English Platform: Geliştirme Süreci', excerpt:'Çocuklar için İngilizce öğretme platformunu nasıl tasarladım?', content:'Projeye başlarken en büyük zorluk çocukların ilgisini çekebilecek bir UX tasarlamaktı.', category:'proje', date:'2024-11-20', published:false },
]

export const DEFAULT_ABOUT: AboutData = {
  paragraphs:[
    'Yazılım Mühendisliği 4. sınıf öğrencisiyim. Kariyerimi **veri yönetimi** ve **arka plan teknolojileri** üzerine inşa etmeyi hedeflerken, SQL bilgimle veri tabanı tasarımı ve sorgulama süreçlerine odaklanıyorum.',
    'Veriyi işleme ve anlamlandırma konusundaki motivasyonumu, front-end bilgimle birleştirerek **uçtan uca projeler** geliştirmeye çalışıyorum.',
    'Hızlı öğrenen, çözüm odaklı ve takım çalışmasına yatkın bir yazılımcı adayıyım.',
  ],
}
export const DEFAULT_EXP: ExpItem[] = [
  { id:'1', icon:'💼', title:'Gönüllü Stajyer', org:'Mardin Kızıltepe Belediyesi', orgColor:'#ec4899', badge:'Haz 2024 – Ağu 2024', desc:'Staj döneminde kurumsal statik web sayfalarının frontend tasarımını gerçekleştirdim. HTML, CSS ve temel JavaScript kullanarak kullanıcı dostu arayüzler oluşturdum.', sub:'' },
  { id:'2', icon:'🎓', title:'Lisans — Yazılım Mühendisliği', org:'Yakın Doğu Üniversitesi', orgColor:'#a855f7', badge:'2022 – Devam', desc:'4. sınıf öğrencisi olarak yazılım geliştirme, veri tabanı yönetimi ve yapay zeka alanlarında kapsamlı akademik eğitim almaktayım.', sub:'Yapay Zeka ve Bilişim Fakültesi' },
]

export interface Message { id:string; name:string; email:string; message:string; date:string; read:boolean }

/* ══════════ HELPERS ══════════ */
export function loadLS<T>(key:string, def:T):T {
  try { const r=localStorage.getItem(key); return r ? JSON.parse(r) : def } catch { return def }
}

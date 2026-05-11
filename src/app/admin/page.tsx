'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [show, setShow]         = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (localStorage.getItem('elif-admin') === 'true') {
      router.replace('/admin/dashboard')
    }
  }, [router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise((r) => setTimeout(r, 900))
    if (password === 'elif2024') {
      localStorage.setItem('elif-admin', 'true')
      router.push('/admin/dashboard')
    } else {
      setError('Yanlış şifre. Lütfen tekrar deneyin.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #fdf0fa 0%, #f5e6ff 50%, #e8f5fe 100%)' }}>

      {/* Blobs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl animate-blob"
          style={{ background: 'rgba(244,114,182,0.3)' }} />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full blur-3xl animate-blob"
          style={{ background: 'rgba(192,132,252,0.3)', animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-3xl"
          style={{ background: 'rgba(251,207,232,0.4)' }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl shadow-pink-200/50 border border-pink-100">

          {/* Logo / Avatar */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-4
                            bg-gradient-to-br from-pink-400 to-fuchsia-600 shadow-lg shadow-pink-300/40">
              🌸
            </div>
            <h1 className="text-2xl font-black text-[#1a0028]">Admin Paneli</h1>
            <p className="text-sm text-[#7c4d99] mt-1">Elif Akmeşe · Portfolyo Yönetimi</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[#4a1066] mb-2">Şifre</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3.5 rounded-2xl bg-pink-50 border border-pink-200
                             text-[#1a0028] placeholder-pink-300 focus:outline-none
                             focus:border-pink-400 focus:ring-2 focus:ring-pink-200 transition-all pr-12"
                />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-pink-400 hover:text-pink-600 transition-colors text-lg">
                  {show ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                <span>⚠️</span> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full py-4 rounded-2xl font-bold text-white transition-all
                         bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600
                         hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]
                         disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100
                         shadow-lg shadow-pink-300/40"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Giriş yapılıyor...
                </span>
              ) : 'Giriş Yap ✨'}
            </button>
          </form>

          <p className="text-center text-xs text-[#b08acc] mt-6">
            Şifreyi unuttunuz? Elif ile iletişime geçin.
          </p>
        </div>

        {/* Back link */}
        <div className="text-center mt-5">
          <a href="/" className="text-sm text-[#7c4d99] hover:text-pink-600 transition-colors">
            ← Portfolyoya Dön
          </a>
        </div>
      </div>
    </div>
  )
}

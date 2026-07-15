import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Lock, UserPlus } from 'lucide-react'
import { register, getAuthStatus } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const AVATARS = ['🍓', '🦆', '🦁', '🦅', '🐺', '🐯', '🦊', '🐻', '🐲', '🦄']

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', password: '', confirm: '', avatar: '🍓' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [regOpen, setRegOpen] = useState(true)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    getAuthStatus().then(res => setRegOpen(res.data.registration_open)).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('كلمتا المرور غير متطابقتين')
      return
    }
    setLoading(true)
    try {
      const res = await register({ username: form.username, password: form.password, avatar: form.avatar })
      setSuccess(res.data.message)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.response?.data?.error || 'حدث خطأ. حاول مجدداً.')
    } finally {
      setLoading(false)
    }
  }

  if (!regOpen) return (
    <div className="min-h-screen flex items-center justify-center bg-bg" dir="rtl">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center p-10 bg-white rounded-4xl shadow-xl max-w-sm"
      >
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-black text-gray-800 mb-2">مكتمل!</h2>
        <p className="text-gray-500 mb-6">وصل عدد اللاعبين للحد الأقصى (2 لاعبين)</p>
        <Link to="/login" className="btn-primary inline-block">العودة لتسجيل الدخول</Link>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" dir="rtl"
      style={{ background: 'linear-gradient(135deg, #F8F7F4 0%, #F2E8CF 50%, #e8f5ee 100%)' }}
    >
      {['🏆', '⭐', '🎯'].map((e, i) => (
        <motion.div key={i} className="absolute text-5xl opacity-10 pointer-events-none"
          style={{ top: `${20 + i * 25}%`, left: i % 2 === 0 ? '5%' : undefined, right: i % 2 !== 0 ? '5%' : undefined }}
          animate={{ y: [0, -20, 0] }} transition={{ duration: 3 + i, repeat: Infinity }}>{e}</motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-4xl shadow-2xl p-8 w-full max-w-md mx-4 z-10"
      >
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">👋</div>
          <h1 className="text-2xl font-black text-gray-900 mb-1">إنشاء حساب</h1>
          <p className="text-gray-400 text-sm">انضم للتحدي وكن أفضل من صديقك</p>
        </div>

        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-success/10 border border-success/20 text-success rounded-2xl p-4 text-center mb-4"
          >
            <div className="text-3xl mb-2">🎉</div>
            <p className="font-semibold">{success}</p>
            <p className="text-sm mt-1">جاري التحويل...</p>
          </motion.div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-danger/10 border border-danger/20 text-danger rounded-2xl p-3 text-sm text-center"
              >
                {error}
              </motion.div>
            )}

            {/* Avatar picker */}
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-2">اختر أفاتارك</label>
              <div className="grid grid-cols-5 gap-2">
                {AVATARS.map(av => (
                  <button
                    key={av} type="button"
                    onClick={() => setForm({ ...form, avatar: av })}
                    className={`text-2xl p-2 rounded-xl border-2 transition-all
                      ${form.avatar === av
                        ? 'border-primary bg-primary/10 scale-110'
                        : 'border-gray-100 hover:border-primary/30'}`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <User size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text" placeholder="اسم المستخدم"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className="input-field pr-11" required minLength={3}
              />
            </div>

            <div className="relative">
              <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password" placeholder="كلمة المرور"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="input-field pr-11" required minLength={6}
              />
            </div>

            <div className="relative">
              <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="password" placeholder="تأكيد كلمة المرور"
                value={form.confirm}
                onChange={e => setForm({ ...form, confirm: e.target.value })}
                className="input-field pr-11" required
              />
            </div>

            <motion.button
              type="submit" disabled={loading}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><UserPlus size={18} /><span>إنشاء الحساب</span></>}
            </motion.button>
          </form>
        )}

        <p className="text-center mt-6 text-sm text-gray-500">
          لديك حساب؟{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">تسجيل الدخول</Link>
        </p>
      </motion.div>
    </div>
  )
}

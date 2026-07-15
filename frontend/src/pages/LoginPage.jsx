import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import { login } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const QUOTES = [
  'نافس صديقك... وكن الأفضل كل يوم.',
  'كل إنجاز صغير يقربك من هدفك.',
  'النجاح يبدأ بخطوة واحدة.'
]

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '', remember: false })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await login(form)
      setUser(res.data.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'حدث خطأ. حاول مجدداً.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" dir="rtl"
      style={{ background: 'linear-gradient(135deg, #F8F7F4 0%, #F2E8CF 50%, #e8f5ee 100%)' }}
    >
      {/* Floating decorations */}
      {['🏆', '⭐', '🎯', '🔥', '💫', '✨'].map((emoji, i) => (
        <motion.div
          key={i}
          className="absolute text-4xl opacity-20 select-none pointer-events-none"
          style={{
            top: `${10 + i * 14}%`,
            left: i % 2 === 0 ? `${5 + i * 8}%` : undefined,
            right: i % 2 !== 0 ? `${5 + i * 8}%` : undefined,
          }}
          animate={{
            y: [0, -20, 0],
            rotate: [0, 10, -10, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
        >
          {emoji}
        </motion.div>
      ))}

      {/* Stars */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={`star-${i}`}
          className="absolute w-1 h-1 bg-accent rounded-full"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
          }}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.5, 0.8] }}
          transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
        />
      ))}

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="bg-white rounded-4xl shadow-2xl p-8 w-full max-w-md mx-4 relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="text-7xl mb-4 inline-block"
          >
            🏆
          </motion.div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">تحدي الإنجاز</h1>
          <p className="text-gray-500 text-sm font-medium">
            {QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length]}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-danger/10 border border-danger/20 text-danger rounded-2xl p-3 text-sm text-center"
            >
              {error}
            </motion.div>
          )}

          <div className="relative">
            <User size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="اسم المستخدم"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
              className="input-field pr-11"
              required
            />
          </div>

          <div className="relative">
            <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="كلمة المرور"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              className="input-field pr-11 pl-11"
              required
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={e => setForm({ ...form, remember: e.target.checked })}
                className="w-4 h-4 accent-primary rounded"
              />
              <span className="text-gray-600">تذكرني</span>
            </label>
            <button type="button" className="text-primary hover:underline font-medium">
              نسيت كلمة المرور؟
            </button>
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn size={18} />
                <span>دخول</span>
              </>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-gray-400 text-sm">أو</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Register link */}
        <Link to="/register">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-secondary w-full text-base"
          >
            إنشاء حساب جديد
          </motion.button>
        </Link>
      </motion.div>
    </div>
  )
}

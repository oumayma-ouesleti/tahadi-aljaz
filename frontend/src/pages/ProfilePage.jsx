import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Edit2, Check, X } from 'lucide-react'
import { getAchievements, getStats, updateProfile } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const AVATARS = ['🍓', '🦆', '🦁', '🦅', '🐺', '🐯', '🦊', '🐻', '🐲', '🦄']

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [achievements, setAchievements] = useState([])
  const [stats, setStats] = useState(null)
  const [editingAvatar, setEditingAvatar] = useState(false)
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '🦁')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getAchievements().then(res => setAchievements(res.data.achievements.filter(a => a.unlocked)))
    getStats().then(res => setStats(res.data))
  }, [])

  const handleSaveAvatar = async () => {
    setSaving(true)
    try {
      await updateProfile({ avatar: selectedAvatar })
      await refreshUser()
      setEditingAvatar(false)
    } catch {}
    setSaving(false)
  }

  const joinDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })
    : ''

  const xpToNext = user ? user.level * 100 : 100
  const xpProgress = user ? (user.xp % 100) : 0

  const statCards = [
    { icon: '🏆', label: 'الانتصارات', value: user?.wins || 0 },
    { icon: '⭐', label: 'المستوى', value: user?.level || 1 },
    { icon: '⚡', label: 'XP', value: user?.xp || 0 },
    { icon: '🔥', label: 'السلسلة', value: `${user?.streak || 0} يوم` },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative mb-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-24 h-24 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full
                         flex items-center justify-center text-5xl shadow-lg border-4 border-white cursor-pointer"
              onClick={() => setEditingAvatar(true)}
            >
              {user?.avatar}
            </motion.div>
            <button
              onClick={() => setEditingAvatar(true)}
              className="absolute -bottom-1 -left-1 w-7 h-7 bg-primary text-white rounded-full
                         flex items-center justify-center shadow hover:bg-primary-dark transition-colors"
            >
              <Edit2 size={12} />
            </button>
          </div>

          {/* Avatar picker */}
          {editingAvatar && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-secondary rounded-3xl p-4 mb-4 w-full"
            >
              <p className="text-sm font-semibold text-gray-600 mb-3">اختر أفاتارك</p>
              <div className="grid grid-cols-5 gap-2 mb-3">
                {AVATARS.map(av => (
                  <button
                    key={av}
                    onClick={() => setSelectedAvatar(av)}
                    className={`text-2xl p-2 rounded-xl border-2 transition-all
                      ${selectedAvatar === av
                        ? 'border-primary bg-white scale-110 shadow'
                        : 'border-transparent hover:border-primary/30'}`}
                  >
                    {av}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingAvatar(false)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl
                             bg-white text-gray-500 text-sm font-semibold hover:bg-gray-50"
                >
                  <X size={14} /> إلغاء
                </button>
                <button
                  onClick={handleSaveAvatar}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl
                             bg-primary text-white text-sm font-semibold"
                >
                  {saving
                    ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <><Check size={14} /> حفظ</>
                  }
                </button>
              </div>
            </motion.div>
          )}

          <h1 className="text-2xl font-black text-gray-900">{user?.username}</h1>
          <p className="text-gray-400 text-sm mt-1">انضم في {joinDate}</p>

          {/* Level */}
          <div className="w-full mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="font-semibold text-primary">المستوى {user?.level}</span>
              <span className="text-gray-400">{xpProgress}/{xpToNext} XP</span>
            </div>
            <div className="xp-bar h-3">
              <motion.div
                className="xp-bar-fill"
                initial={{ width: 0 }}
                animate={{ width: `${(xpProgress / xpToNext) * 100}%` }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {statCards.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            className="card p-4 text-center"
          >
            <div className="text-3xl mb-2">{s.icon}</div>
            <p className="text-xl font-black text-gray-800">{s.value}</p>
            <p className="text-xs text-gray-400">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Category stats */}
      {stats?.by_category?.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <h2 className="font-black text-gray-800 mb-4">المهام حسب الفئة</h2>
          <div className="space-y-3">
            {stats.by_category.sort((a, b) => b.count - a.count).map((c, i) => {
              const max = Math.max(...stats.by_category.map(x => x.count))
              const pct = max ? (c.count / max) * 100 : 0
              return (
                <div key={c.category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{c.category}</span>
                    <span className="text-gray-400">{c.count}</span>
                  </div>
                  <div className="xp-bar">
                    <motion.div
                      className="xp-bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: i * 0.05 }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <h2 className="font-black text-gray-800 mb-4">
            إنجازاتي ({achievements.length})
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {achievements.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.07, type: 'spring' }}
                className="text-center"
                title={a.title}
              >
                <div className="text-4xl mb-1">{a.icon}</div>
                <p className="text-xs text-gray-500 leading-tight">{a.title}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

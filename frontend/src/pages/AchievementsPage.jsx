import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { getAchievements } from '../utils/api'

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAchievements()
      .then(res => setAchievements(res.data.achievements))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center h-40 items-center"><div className="spinner" /></div>

  const unlocked = achievements.filter(a => a.unlocked)
  const locked = achievements.filter(a => !a.unlocked)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">الإنجازات</h1>
        <p className="text-gray-400 text-sm mt-1">
          {unlocked.length}/{achievements.length} مفتوح
        </p>
      </div>

      {/* Progress bar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-600">تقدمك</span>
          <span className="text-sm font-black text-primary">
            {achievements.length ? Math.round((unlocked.length / achievements.length) * 100) : 0}%
          </span>
        </div>
        <div className="xp-bar h-3">
          <motion.div
            className="xp-bar-fill"
            initial={{ width: 0 }}
            animate={{ width: `${achievements.length ? (unlocked.length / achievements.length) * 100 : 0}%` }}
            transition={{ duration: 1 }}
          />
        </div>
      </div>

      {/* Unlocked */}
      {unlocked.length > 0 && (
        <div>
          <h2 className="font-black text-gray-700 mb-3 flex items-center gap-2">
            <span>🔓</span> مفتوحة ({unlocked.length})
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {unlocked.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="card p-5 border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5"
              >
                <div className="flex items-start gap-4">
                  <motion.div
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    className="text-4xl"
                  >
                    {a.icon}
                  </motion.div>
                  <div className="flex-1">
                    <h3 className="font-black text-gray-800">{a.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{a.desc}</p>
                    <span className="badge bg-success/10 text-success mt-2">✓ مفتوح</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <div>
          <h2 className="font-black text-gray-700 mb-3 flex items-center gap-2">
            <span>🔒</span> مقفلة ({locked.length})
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {locked.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="card p-5 opacity-60 grayscale"
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{a.icon}</div>
                  <div>
                    <h3 className="font-black text-gray-600">{a.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{a.desc}</p>
                    <span className="badge bg-gray-100 text-gray-400 mt-2">🔒 مقفل</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

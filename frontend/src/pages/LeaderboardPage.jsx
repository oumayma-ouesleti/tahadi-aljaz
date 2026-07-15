import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { getLeaderboard } from '../utils/api'
import { useAuth } from '../context/AuthContext'

export default function LeaderboardPage() {
  const [board, setBoard] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    getLeaderboard().then(res => setBoard(res.data.leaderboard)).catch(() => {})
  }, [])

  const medals = ['🥇', '🥈', '🥉']
  const rankColors = ['from-accent/20 to-yellow-50 border-accent/30', 'from-gray-100 to-gray-50 border-gray-200', 'from-orange-50 to-yellow-50 border-orange-200']

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-black text-gray-900 mb-1">لوحة المتصدرين</h1>
        <p className="text-gray-400 text-sm">من يستحق التاج؟ 👑</p>
      </div>

      {board.length === 0 ? (
        <div className="text-center py-16 card">
          <div className="text-5xl mb-3">🏆</div>
          <p className="text-gray-400">لا يوجد لاعبون بعد</p>
        </div>
      ) : (
        <div className="space-y-4">
          {board.map((u, i) => (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`card p-6 border bg-gradient-to-r ${rankColors[i] || 'from-white to-white border-gray-100'}
                ${u.id === user?.id ? 'ring-2 ring-primary' : ''}`}
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="text-4xl w-12 text-center flex-shrink-0">
                  {medals[i] || `#${i + 1}`}
                </div>

                {/* Avatar */}
                <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-3xl shadow border-2 border-white flex-shrink-0">
                  {u.avatar}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-black text-gray-800 text-lg">{u.username}</h3>
                    {u.id === user?.id && (
                      <span className="badge bg-primary/10 text-primary text-xs">أنا</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
                    <span>المستوى <span className="font-bold text-primary">{u.level}</span></span>
                    <span>الانتصارات <span className="font-bold text-accent">{u.wins}</span></span>
                    <span>السلسلة <span className="font-bold text-orange-500">🔥{u.streak}</span></span>
                  </div>
                </div>

                {/* XP */}
                <div className="text-center flex-shrink-0">
                  <p className="text-xl font-black text-primary">{u.xp}</p>
                  <p className="text-xs text-gray-400">XP</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Flame, Trophy, Zap, TrendingUp, X } from 'lucide-react'
import { getDashboard, getTasks, createTask, completeTask, deleteTask } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import TaskCard from '../components/TaskCard'
import WinOverlay from '../components/WinOverlay'

const CATEGORIES = ['دراسة', 'مشروع', 'رياضة', 'عبادات', 'صحة', 'قرآن', 'تطوير الذات', 'أخرى']
const CATEGORY_ICONS = { 'دراسة': '📚', 'مشروع': '💻', 'رياضة': '💪', 'عبادات': '🕌', 'صحة': '🍎', 'قرآن': '📖', 'تطوير الذات': '🧠', 'أخرى': '⭐' }

export default function DashboardPage() {
  const { user, refreshUser } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [tasks, setTasks] = useState([])
  const [showAddTask, setShowAddTask] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', category: 'دراسة' })
  const [showWin, setShowWin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [allUsers, setAllUsers] = useState([])

  const fetchAll = useCallback(async () => {
    try {
      const [dashRes, taskRes] = await Promise.all([getDashboard(), getTasks()])
      // tasks are persistent — no date filter
      setDashboard(dashRes.data)
      setTasks(taskRes.data.tasks)
      setAllUsers(dashRes.data.players.map(p => p.user))
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 15000)
    return () => clearInterval(interval)
  }, [fetchAll])

  const handleComplete = async (taskId) => {
    try {
      const res = await completeTask(taskId)
      if (res.data.winner_id) setShowWin(true)
      await Promise.all([fetchAll(), refreshUser()])
    } catch {}
  }

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId)
      fetchAll()
    } catch {}
  }

  const handleAddTask = async (e) => {
    e.preventDefault()
    if (!newTask.title.trim()) return
    try {
      await createTask(newTask)
      setNewTask({ title: '', category: 'دراسة' })
      setShowAddTask(false)
      fetchAll()
    } catch {}
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-bounce">🏆</div>
        <div className="spinner mx-auto" />
      </div>
    </div>
  )

  const myPlayer = dashboard?.players?.find(p => p.user.id === user?.id)
  const opponent = dashboard?.players?.find(p => p.user.id !== user?.id)
  const dailyWinnerId = dashboard?.daily_winner_id

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <WinOverlay show={showWin} onClose={() => setShowWin(false)} username={user?.username} />

      {/* Quote */}
      {dashboard?.quote && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-l from-primary/10 to-accent/10 rounded-3xl p-4 border border-primary/10"
        >
          <p className="text-center text-gray-700 font-medium text-sm">
            <span className="text-primary">✨ </span>
            "{dashboard.quote}"
          </p>
        </motion.div>
      )}

      {/* Battle Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
            🏆 تحدي اليوم
          </h2>
          <span className="badge bg-accent/10 text-accent text-sm">
            {new Date().toLocaleDateString('ar-SA', { weekday: 'long' })}
          </span>
        </div>

        {dashboard?.players?.length === 2 ? (
          <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
            {/* My Player */}
            <PlayerCard player={myPlayer} isMe={true} winnerId={dailyWinnerId} />

            {/* VS */}
            <div className="flex flex-col items-center gap-2">
              <div className="vs-badge">VS</div>
              {dailyWinnerId && (
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="text-2xl"
                >
                  {dailyWinnerId === user?.id ? '🏆' : '😤'}
                </motion.div>
              )}
            </div>

            {/* Opponent */}
            {opponent
              ? <PlayerCard player={opponent} isMe={false} winnerId={dailyWinnerId} />
              : (
                <div className="text-center p-6 border-2 border-dashed border-gray-200 rounded-3xl">
                  <div className="text-4xl mb-2">👥</div>
                  <p className="text-gray-400 text-sm font-medium">في انتظار صديقك...</p>
                </div>
              )
            }
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-5xl mb-3">⏳</div>
            <p className="text-gray-500">في انتظار انضمام صديقك للتحدي</p>
          </div>
        )}
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: '🔥', label: 'سلسلة الإنجاز', value: `${user?.streak || 0} يوم`, color: 'from-orange-400 to-red-400' },
          { icon: '🏆', label: 'عدد الانتصارات', value: user?.wins || 0, color: 'from-accent to-yellow-500' },
          { icon: '⭐', label: 'المستوى', value: user?.level || 1, color: 'from-primary to-emerald-400' },
          { icon: '⚡', label: 'نقاط XP', value: user?.xp || 0, color: 'from-blue-400 to-indigo-400' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card p-4 text-center"
          >
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className={`text-2xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
              {stat.value}
            </p>
            <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tasks Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-black text-gray-800">مهام اليوم</h2>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddTask(true)}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
          >
            <Plus size={16} />
            إضافة مهمة
          </motion.button>
        </div>

        <AnimatePresence>
          {tasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="text-5xl mb-3">📝</div>
              <p className="text-gray-400 font-medium">لا توجد مهام اليوم</p>
              <p className="text-gray-300 text-sm mt-1">أضف مهمة أولى لبدء التحدي!</p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  currentUserId={user?.id}
                  allUsers={allUsers}
                  onComplete={handleComplete}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showAddTask && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4"
            onClick={() => setShowAddTask(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50 }}
              className="bg-white rounded-4xl p-6 w-full max-w-md shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black text-gray-800">إضافة مهمة جديدة</h3>
                <button onClick={() => setShowAddTask(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddTask} className="space-y-4">
                <input
                  autoFocus
                  type="text"
                  placeholder="عنوان المهمة..."
                  value={newTask.title}
                  onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                  className="input-field text-base"
                  required
                />

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">الفئة</label>
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat} type="button"
                        onClick={() => setNewTask({ ...newTask, category: cat })}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 text-xs font-medium transition-all
                          ${newTask.category === cat
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-gray-100 text-gray-500 hover:border-primary/30'}`}
                      >
                        <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
                        <span>{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowAddTask(false)} className="btn-secondary flex-1">
                    إلغاء
                  </button>
                  <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                    <Plus size={16} />
                    إضافة
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Player card sub-component
function PlayerCard({ player, isMe, winnerId }) {
  const isWinner = winnerId === player?.user?.id
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`p-4 rounded-3xl text-center transition-all
        ${isWinner ? 'bg-accent/10 ring-2 ring-accent' : 'bg-secondary/50'}
        ${isMe ? 'order-first' : ''}`}
    >
      {isWinner && (
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="text-2xl mb-2"
        >🏆</motion.div>
      )}

      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-4xl shadow-md mx-auto mb-3 border-4 border-white">
        {player?.user?.avatar}
      </div>

      <p className="font-black text-gray-800 text-sm mb-1">
        {player?.user?.username}
        {isMe && <span className="text-primary text-xs mr-1">(أنا)</span>}
      </p>

      <p className="text-xs text-gray-500 mb-3">المستوى {player?.user?.level}</p>

      {/* Progress bar */}
      <div className="xp-bar mb-1">
        <motion.div
          className="xp-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${player?.progress || 0}%` }}
          transition={{ duration: 1, delay: 0.2 }}
        />
      </div>
      <p className="text-xs text-gray-400 mb-3">
        {player?.completed_tasks}/{player?.total_tasks} مهمة
      </p>

      <div className="flex justify-center gap-3 text-xs">
        <span className="text-primary font-bold">⚡ {player?.user?.xp} XP</span>
        <span className="text-danger font-bold">🏆 {player?.user?.wins}</span>
      </div>
    </motion.div>
  )
}

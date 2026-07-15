import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Filter, CheckCircle, Circle } from 'lucide-react'
import { getTasks, completeTask, deleteTask } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import TaskCard from '../components/TaskCard'
import WinOverlay from '../components/WinOverlay'

const CATEGORIES = ['الكل', 'دراسة', 'مشروع', 'رياضة', 'عبادات', 'صحة', 'قرآن', 'تطوير الذات', 'أخرى']

export default function TasksPage() {
  const { user, refreshUser } = useAuth()
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('الكل')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showWin, setShowWin] = useState(false)
  const [allUsers, setAllUsers] = useState([])

  useEffect(() => { fetchTasks() }, [])

  const fetchTasks = async () => {
    try {
      const res = await getTasks()  // no date — tasks are persistent
      setTasks(res.data.tasks)
      if (res.data.tasks.length > 0) {
        const userIds = Object.keys(res.data.tasks[0].statuses || {})
        setAllUsers(userIds.map(id => ({ id: parseInt(id) })))
      }
    } catch {}
  }

  const handleComplete = async (taskId) => {
    try {
      const res = await completeTask(taskId)
      if (res.data.winner_id) setShowWin(true)
      await Promise.all([fetchTasks(), refreshUser()])
    } catch {}
  }

  const handleDelete = async (taskId) => {
    try {
      await deleteTask(taskId)
      fetchTasks()
    } catch {}
  }

  const filtered = tasks.filter(t => {
    const catMatch = filter === 'الكل' || t.category === filter
    const myStatus = t.statuses?.[String(user?.id)]
    const statusMatch =
      statusFilter === 'all' ||
      (statusFilter === 'done' && myStatus?.completed) ||
      (statusFilter === 'pending' && !myStatus?.completed)
    return catMatch && statusMatch
  })

  const completedCount = tasks.filter(t => t.statuses?.[String(user?.id)]?.completed).length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <WinOverlay show={showWin} onClose={() => setShowWin(false)} />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">المهام</h1>
          <p className="text-gray-400 text-sm mt-1">{completedCount}/{tasks.length} مكتملة اليوم</p>
        </div>
        <div className="w-16 h-16 relative">
          <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#F2E8CF" strokeWidth="3" />
            <motion.circle
              cx="18" cy="18" r="15.9" fill="none"
              stroke="#5B8A72" strokeWidth="3"
              strokeDasharray={`${tasks.length ? (completedCount / tasks.length) * 100 : 0} 100`}
              strokeLinecap="round"
              initial={{ strokeDasharray: '0 100' }}
              animate={{ strokeDasharray: `${tasks.length ? (completedCount / tasks.length) * 100 : 0} 100` }}
              transition={{ duration: 1 }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-black text-primary">
            {tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0}%
          </span>
        </div>
      </div>

      {/* Status filter */}
      <div className="flex gap-2">
        {[
          { value: 'all', label: 'الكل', icon: <Filter size={14} /> },
          { value: 'pending', label: 'معلقة', icon: <Circle size={14} /> },
          { value: 'done', label: 'مكتملة', icon: <CheckCircle size={14} /> },
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${statusFilter === f.value ? 'bg-primary text-white shadow-glow' : 'bg-white text-gray-500 hover:bg-secondary'}`}
          >
            {f.icon}{f.label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all
              ${filter === cat ? 'bg-accent text-white' : 'bg-white text-gray-500 hover:bg-secondary'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Task list */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-16 card"
          >
            <div className="text-5xl mb-3">🎯</div>
            <p className="text-gray-400 font-medium">لا توجد مهام في هذه الفئة</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filtered.map(task => (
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
  )
}

import React from 'react'
import { motion } from 'framer-motion'
import { Check, Trash2, Zap } from 'lucide-react'

const CATEGORY_META = {
  'دراسة':         { icon: '📚', cls: 'cat-study' },
  'مشروع':         { icon: '💻', cls: 'cat-project' },
  'رياضة':         { icon: '💪', cls: 'cat-sport' },
  'عبادات':        { icon: '🕌', cls: 'cat-worship' },
  'صحة':           { icon: '🍎', cls: 'cat-health' },
  'قرآن':          { icon: '📖', cls: 'cat-quran' },
  'تطوير الذات':   { icon: '🧠', cls: 'cat-dev' },
  'أخرى':          { icon: '⭐', cls: 'cat-other' },
}

export default function TaskCard({ task, currentUserId, allUsers, onComplete, onDelete }) {
  const meta = CATEGORY_META[task.category] || { icon: '⭐', cls: 'cat-other' }
  const myStatus = task.statuses?.[String(currentUserId)]
  const isCompleted = myStatus?.completed

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      whileHover={{ y: -2 }}
      className={`task-card ${isCompleted ? 'completed' : ''}`}
    >
      <div className="flex items-start gap-3">
        {/* Category icon */}
        <div className="text-2xl mt-0.5 flex-shrink-0">{meta.icon}</div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-semibold text-sm leading-snug ${isCompleted ? 'line-through text-gray-400' : 'text-gray-800'}`}>
              {task.title}
            </h3>
            {task.created_by === currentUserId && (
              <button
                onClick={() => onDelete(task.id)}
                className="flex-shrink-0 p-1 text-gray-300 hover:text-danger transition-colors rounded-lg hover:bg-danger/10"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`badge ${meta.cls}`}>
              {task.category}
            </span>
            <span className="badge bg-accent/10 text-accent">
              <Zap size={10} />
              {task.xp_reward} XP
            </span>
            {isCompleted && myStatus?.completed_at && (
              <span className="badge bg-success/10 text-success">
                ✓ {new Date(myStatus.completed_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>

          {/* Players status */}
          {allUsers && allUsers.length > 1 && (
            <div className="flex items-center gap-3 mt-2">
              {allUsers.map(u => {
                const s = task.statuses?.[String(u.id)]
                return (
                  <div key={u.id} className="flex items-center gap-1">
                    <span className="text-sm">{u.avatar}</span>
                    <span className={`text-xs font-medium ${s?.completed ? 'text-success' : 'text-gray-300'}`}>
                      {s?.completed ? '✓' : '○'}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Checkbox */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onComplete(task.id)}
          className={`flex-shrink-0 w-8 h-8 rounded-xl border-2 flex items-center justify-center
            transition-all duration-300
            ${isCompleted
              ? 'bg-success border-success text-white shadow-md'
              : 'border-gray-300 hover:border-primary hover:bg-primary/5'}`}
        >
          {isCompleted && (
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <Check size={14} strokeWidth={3} />
            </motion.div>
          )}
        </motion.button>
      </div>
    </motion.div>
  )
}

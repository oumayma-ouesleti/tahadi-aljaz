import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, ChevronLeft, X } from 'lucide-react'
import { getCalendar } from '../utils/api'

const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

export default function CalendarPage() {
  const [calData, setCalData] = useState({})
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)

  useEffect(() => {
    getCalendar().then(res => setCalData(res.data.calendar)).catch(() => {})
  }, [])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))

  const getStatus = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return calData[dateStr]
  }

  const statusColors = {
    completed: 'bg-success text-white',
    partial: 'bg-accent/80 text-white',
    failed: 'bg-danger/70 text-white',
  }

  const today = new Date()

  // Summary counts
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const counts = { completed: 0, partial: 0, failed: 0, none: 0 }
  monthDays.forEach(d => {
    const s = getStatus(d)
    if (s) counts[s.status]++
    else counts.none++
  })

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-gray-900">التقويم</h1>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'أيام مكتملة', count: counts.completed, color: 'bg-success/10 text-success', icon: '✅' },
          { label: 'أيام جزئية', count: counts.partial, color: 'bg-accent/10 text-accent', icon: '🟡' },
          { label: 'أيام فائتة', count: counts.failed, color: 'bg-danger/10 text-danger', icon: '❌' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}
            className={`card p-4 text-center ${s.color}`}
          >
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className="text-2xl font-black">{s.count}</p>
            <p className="text-xs mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Calendar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="p-2 hover:bg-secondary rounded-xl transition-colors">
            <ChevronRight size={20} />
          </button>
          <h2 className="font-black text-gray-800 text-lg">
            {MONTHS_AR[month]} {year}
          </h2>
          <button onClick={nextMonth} className="p-2 hover:bg-secondary rounded-xl transition-colors">
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Day names */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS_AR.map(d => (
            <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2">{d.slice(0, 2)}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}

          {monthDays.map(day => {
            const status = getStatus(day)
            const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

            return (
              <motion.button
                key={day}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => status && setSelectedDay({ day, date: dateStr, ...status })}
                className={`
                  aspect-square flex items-center justify-center rounded-xl text-sm font-semibold
                  transition-all duration-200 relative
                  ${status ? `${statusColors[status.status]} cursor-pointer shadow-sm` : 'text-gray-600 hover:bg-secondary'}
                  ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}
                `}
              >
                {day}
                {isToday && !status && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full" />
                )}
              </motion.button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-6 text-xs text-gray-500">
          {[
            { color: 'bg-success', label: 'مكتمل' },
            { color: 'bg-accent', label: 'جزئي' },
            { color: 'bg-danger', label: 'فائت' },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className={`w-3 h-3 rounded-full ${l.color}`} />
              <span>{l.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Day detail modal */}
      <AnimatePresence>
        {selectedDay && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedDay(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between mb-4">
                <h3 className="font-black text-gray-800">يوم {selectedDay.day}</h3>
                <button onClick={() => setSelectedDay(null)}><X size={20} /></button>
              </div>
              <div className={`rounded-2xl p-4 text-center ${
                selectedDay.status === 'completed' ? 'bg-success/10' :
                selectedDay.status === 'partial' ? 'bg-accent/10' : 'bg-danger/10'
              }`}>
                <div className="text-4xl mb-2">
                  {selectedDay.status === 'completed' ? '✅' : selectedDay.status === 'partial' ? '🟡' : '❌'}
                </div>
                <p className="font-black text-gray-800 text-lg">
                  {selectedDay.completed}/{selectedDay.total} مهمة
                </p>
                <p className={`text-sm font-medium mt-1 ${
                  selectedDay.status === 'completed' ? 'text-success' :
                  selectedDay.status === 'partial' ? 'text-accent' : 'text-danger'
                }`}>
                  {selectedDay.status === 'completed' ? 'يوم مكتمل 🎉' :
                   selectedDay.status === 'partial' ? 'مكتمل جزئياً' : 'لم تكتمل'}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

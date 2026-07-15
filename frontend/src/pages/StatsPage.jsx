import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler } from 'chart.js'
import { Doughnut, Bar, Line } from 'react-chartjs-2'
import { getStats } from '../utils/api'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler)

export default function StatsPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStats().then(res => setStats(res.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner" />
    </div>
  )

  const categoryColors = {
    'دراسة': '#3b82f6', 'مشروع': '#8b5cf6', 'رياضة': '#10b981',
    'عبادات': '#f59e0b', 'صحة': '#ef4444', 'قرآن': '#059669',
    'تطوير الذات': '#6366f1', 'أخرى': '#6b7280'
  }

  const categories = stats?.by_category || []
  const doughnutData = {
    labels: categories.map(c => c.category),
    datasets: [{
      data: categories.map(c => c.count),
      backgroundColor: categories.map(c => categoryColors[c.category] || '#6b7280'),
      borderWidth: 0,
      hoverOffset: 8,
    }]
  }

  const dailyLabels = (stats?.daily || []).slice(-14).map(d => {
    const date = new Date(d.date)
    return date.toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })
  })
  const dailyCompleted = (stats?.daily || []).slice(-14).map(d => d.completed)
  const dailyTotal = (stats?.daily || []).slice(-14).map(d => d.total)

  const barData = {
    labels: dailyLabels,
    datasets: [
      {
        label: 'مكتملة',
        data: dailyCompleted,
        backgroundColor: '#5B8A72',
        borderRadius: 8,
        borderSkipped: false,
      },
      {
        label: 'المجموع',
        data: dailyTotal,
        backgroundColor: '#F2E8CF',
        borderRadius: 8,
        borderSkipped: false,
      }
    ]
  }

  const rates = (stats?.daily || []).slice(-14).map(d => d.rate)
  const lineData = {
    labels: dailyLabels,
    datasets: [{
      label: 'نسبة الإنجاز %',
      data: rates,
      borderColor: '#D4AF37',
      backgroundColor: 'rgba(212,175,55,0.1)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#D4AF37',
      pointRadius: 4,
    }]
  }

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { font: { family: 'Cairo' } } } },
    scales: {
      x: { ticks: { font: { family: 'Cairo', size: 11 } } },
      y: { ticks: { font: { family: 'Cairo' } } }
    }
  }

  const statCards = [
    { icon: '✅', label: 'إجمالي المهام المكتملة', value: stats?.total_completed || 0, color: 'text-success' },
    { icon: '📈', label: 'معدل الإنجاز', value: `${stats?.completion_rate || 0}%`, color: 'text-primary' },
    { icon: '🏆', label: 'عدد الانتصارات', value: stats?.wins || 0, color: 'text-accent' },
    { icon: '🔥', label: 'أطول سلسلة', value: `${stats?.streak || 0} يوم`, color: 'text-orange-500' },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">الإحصائيات</h1>
        <p className="text-gray-400 text-sm mt-1">تتبع تقدمك وإنجازاتك</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <motion.div
            key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="card text-center p-5"
          >
            <div className="text-4xl mb-2">{s.icon}</div>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Doughnut */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card">
          <h3 className="font-black text-gray-800 mb-4">المهام حسب الفئة</h3>
          {categories.length > 0 ? (
            <div className="max-w-xs mx-auto">
              <Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { family: 'Cairo', size: 12 } } } } }} />
            </div>
          ) : (
            <div className="text-center py-12 text-gray-300">لا توجد بيانات بعد</div>
          )}
        </motion.div>

        {/* Line chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card">
          <h3 className="font-black text-gray-800 mb-4">نسبة الإنجاز اليومية</h3>
          <Line data={lineData} options={chartOptions} />
        </motion.div>
      </div>

      {/* Bar chart */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card">
        <h3 className="font-black text-gray-800 mb-4">المهام المكتملة آخر 14 يوم</h3>
        <Bar data={barData} options={chartOptions} />
      </motion.div>
    </div>
  )
}

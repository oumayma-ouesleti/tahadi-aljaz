import React, { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, CheckSquare, BarChart2, Calendar, Award,
  Trophy, Settings, LogOut, Bell, User,
  Menu, X, ChevronRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { logout, getNotifications, markNotificationsRead } from '../utils/api'

const navItems = [
  { to: '/', icon: Home, label: 'الرئيسية' },
  { to: '/tasks', icon: CheckSquare, label: 'المهام' },
  { to: '/calendar', icon: Calendar, label: 'التقويم' },
  { to: '/stats', icon: BarChart2, label: 'الإحصائيات' },
  { to: '/achievements', icon: Award, label: 'الإنجازات' },
  { to: '/settings', icon: Settings, label: 'الإعدادات' },
]

export default function Layout() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [showNotifs, setShowNotifs] = useState(false)

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications()
      setNotifications(res.data.notifications)
    } catch {}
  }

  const handleLogout = async () => {
    await logout()
    setUser(null)
    navigate('/login')
  }

  const unreadCount = notifications.filter(n => !n.read).length
  const today = new Date().toLocaleDateString('ar-SA', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  })

  const handleNotifClick = async () => {
    setShowNotifs(!showNotifs)
    if (!showNotifs && unreadCount > 0) {
      await markNotificationsRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }
  }

  return (
    <div className="flex min-h-screen bg-bg" dir="rtl">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed right-0 top-0 h-full w-64 bg-white shadow-xl z-30 flex flex-col
          lg:static lg:translate-x-0 transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-secondary">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏆</span>
            <div>
              <h1 className="font-black text-primary text-lg leading-tight">تحدي الإنجاز</h1>
              <p className="text-xs text-gray-400">نافس صديقك كل يوم</p>
            </div>
          </div>
        </div>

        {/* User info */}
        <div
          className="p-4 mx-4 mt-4 bg-secondary rounded-2xl cursor-pointer hover:bg-primary/10 transition-all"
          onClick={() => navigate('/profile')}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-xl shadow">
              {user?.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-800 text-sm truncate">{user?.username}</p>
              <p className="text-xs text-primary font-medium">المستوى {user?.level} ⭐</p>
            </div>
            <ChevronRight size={16} className="text-gray-400 rotate-180" />
          </div>
          {/* XP bar */}
          <div className="mt-2 xp-bar">
            <motion.div
              className="xp-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${user?.xp % 100}%` }}
              transition={{ duration: 1 }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1 text-center">{user?.xp} XP</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Leaderboard & Logout */}
        <div className="p-4 border-t border-secondary space-y-1">
          <NavLink
            to="/leaderboard"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <Trophy size={18} />
            <span>المتصدرون</span>
          </NavLink>
          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-danger hover:bg-danger/10 hover:text-danger"
          >
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-secondary px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 rounded-xl hover:bg-secondary transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} className="text-gray-600" />
            </button>
            <div>
              <p className="text-xs text-gray-400">{today}</p>
              <p className="font-bold text-gray-800">
                أهلاً، <span className="text-primary">{user?.username}</span> 👋
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={handleNotifClick}
                className="p-2 rounded-xl hover:bg-secondary transition-colors relative"
              >
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-danger rounded-full 
                               flex items-center justify-center text-white text-xs font-bold"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </button>

              <AnimatePresence>
                {showNotifs && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl 
                               border border-gray-100 overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-secondary">
                      <h3 className="font-bold text-gray-800">الإشعارات</h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-gray-400">
                          <Bell size={32} className="mx-auto mb-2 opacity-30" />
                          <p className="text-sm">لا توجد إشعارات</p>
                        </div>
                      ) : (
                        notifications.map(n => (
                          <div
                            key={n.id}
                            className={`p-3 border-b border-gray-50 text-sm 
                              ${!n.read ? 'bg-primary/5' : ''}`}
                          >
                            <p className="text-gray-700">{n.message}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(n.created_at).toLocaleTimeString('ar-SA')}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile */}
            <button
              onClick={() => navigate('/profile')}
              className="w-9 h-9 bg-primary rounded-full flex items-center justify-center
                         text-lg shadow hover:shadow-glow transition-all"
            >
              {user?.avatar}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="p-6"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

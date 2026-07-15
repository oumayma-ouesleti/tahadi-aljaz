import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Moon, Sun, Bell, Volume2, Music, Globe, Shield } from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    sound: true,
    music: false,
    language: 'ar',
  })

  const toggle = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }))

  const ToggleSwitch = ({ value, onChange }) => (
    <button
      onClick={onChange}
      className={`relative w-12 h-6 rounded-full transition-colors duration-300
        ${value ? 'bg-primary' : 'bg-gray-200'}`}
    >
      <motion.div
        animate={{ x: value ? 24 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
      />
    </button>
  )

  const sections = [
    {
      title: 'المظهر',
      items: [
        {
          icon: settings.darkMode ? <Moon size={20} /> : <Sun size={20} />,
          label: 'الوضع الداكن',
          desc: 'تغيير مظهر التطبيق',
          key: 'darkMode',
          iconColor: 'text-indigo-500 bg-indigo-50',
        },
      ],
    },
    {
      title: 'الإشعارات والصوت',
      items: [
        {
          icon: <Bell size={20} />,
          label: 'الإشعارات',
          desc: 'تلقي إشعارات المهام والمنافسة',
          key: 'notifications',
          iconColor: 'text-blue-500 bg-blue-50',
        },
        {
          icon: <Volume2 size={20} />,
          label: 'المؤثرات الصوتية',
          desc: 'أصوات عند إكمال المهام',
          key: 'sound',
          iconColor: 'text-green-500 bg-green-50',
        },
        {
          icon: <Music size={20} />,
          label: 'موسيقى الخلفية',
          desc: 'تشغيل موسيقى هادئة أثناء العمل',
          key: 'music',
          iconColor: 'text-purple-500 bg-purple-50',
        },
      ],
    },
    {
      title: 'اللغة والمنطقة',
      items: [
        {
          icon: <Globe size={20} />,
          label: 'اللغة',
          desc: 'العربية',
          key: null,
          iconColor: 'text-accent bg-accent/10',
          custom: (
            <select
              value={settings.language}
              onChange={e => setSettings(prev => ({ ...prev, language: e.target.value }))}
              className="input-field w-auto py-1.5 px-3 text-sm"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          ),
        },
      ],
    },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">الإعدادات</h1>
        <p className="text-gray-400 text-sm mt-1">خصّص تجربتك</p>
      </div>

      {sections.map((section, si) => (
        <motion.div
          key={si}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: si * 0.1 }}
          className="card"
        >
          <h2 className="font-black text-gray-700 mb-4 text-sm uppercase tracking-wide">
            {section.title}
          </h2>
          <div className="space-y-1">
            {section.items.map((item, ii) => (
              <div
                key={ii}
                className="flex items-center gap-4 p-3 rounded-2xl hover:bg-secondary/50 transition-colors"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.iconColor}`}>
                  {item.icon}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800 text-sm">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
                {item.custom
                  ? item.custom
                  : <ToggleSwitch value={settings[item.key]} onChange={() => toggle(item.key)} />
                }
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* App info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="card text-center p-6"
      >
        <div className="text-4xl mb-3">🏆</div>
        <h3 className="font-black text-gray-800 mb-1">تحدي الإنجاز</h3>
        <p className="text-gray-400 text-sm">الإصدار 1.0.0</p>
        <p className="text-gray-300 text-xs mt-2">صنع بـ ❤️ للمنافسة الإيجابية</p>
      </motion.div>
    </div>
  )
}

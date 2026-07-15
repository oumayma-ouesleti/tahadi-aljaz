import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Zap, Check, X } from 'lucide-react'
import { getShop, purchaseItem } from '../utils/api'
import { useAuth } from '../context/AuthContext'

export default function ShopPage() {
  const { user, refreshUser } = useAuth()
  const [shop, setShop] = useState({ items: [], xp: 0 })
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)
  const [purchasing, setPurchasing] = useState(null)

  useEffect(() => {
    getShop().then(res => setShop(res.data)).catch(() => {})
  }, [])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handlePurchase = async (item) => {
    if (purchasing) return
    setPurchasing(item.id)
    try {
      const res = await purchaseItem(item.id)
      showToast(res.data.message, 'success')
      setShop(prev => ({ ...prev, xp: res.data.user.xp }))
      await refreshUser()
    } catch (err) {
      showToast(err.response?.data?.error || 'فشل الشراء', 'error')
    }
    setPurchasing(null)
  }

  const types = { all: 'الكل', avatar: 'الأفاتار', theme: 'المظاهر' }
  const filtered = shop.items.filter(i => filter === 'all' || i.type === filter)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-xl font-semibold
              ${toast.type === 'success' ? 'bg-success text-white' : 'bg-danger text-white'}`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900">المتجر</h1>
          <p className="text-gray-400 text-sm mt-1">أنفق نقاط XP لفتح مزايا</p>
        </div>
        <div className="card py-2 px-4 flex items-center gap-2">
          <Zap size={16} className="text-accent" />
          <span className="font-black text-accent">{user?.xp || 0}</span>
          <span className="text-gray-400 text-sm">XP</span>
        </div>
      </div>

      {/* Type filter */}
      <div className="flex gap-2">
        {Object.entries(types).map(([k, v]) => (
          <button
            key={k} onClick={() => setFilter(k)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all
              ${filter === k ? 'bg-primary text-white shadow-glow' : 'bg-white text-gray-500 hover:bg-secondary'}`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item, i) => {
          const canAfford = (user?.xp || 0) >= item.cost
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className={`card p-6 text-center border-2 transition-all
                ${canAfford ? 'border-transparent hover:border-primary/20' : 'border-transparent opacity-60'}`}
            >
              <div className="text-5xl mb-3">{item.icon}</div>
              <h3 className="font-black text-gray-800 mb-1">{item.name}</h3>
              <p className="text-xs text-gray-400 mb-4 capitalize">{item.type === 'avatar' ? 'أفاتار' : 'مظهر'}</p>

              <div className="flex items-center justify-center gap-1 mb-4">
                <Zap size={14} className="text-accent" />
                <span className="font-black text-accent">{item.cost} XP</span>
              </div>

              <motion.button
                whileHover={canAfford ? { scale: 1.05 } : {}}
                whileTap={canAfford ? { scale: 0.95 } : {}}
                onClick={() => canAfford && handlePurchase(item)}
                disabled={!canAfford || purchasing === item.id}
                className={`w-full py-2 rounded-xl font-semibold text-sm transition-all
                  ${canAfford
                    ? 'btn-primary'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
              >
                {purchasing === item.id
                  ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                  : canAfford ? 'شراء' : 'XP غير كافية'}
              </motion.button>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
